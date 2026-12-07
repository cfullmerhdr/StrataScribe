"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const { buildLithologyLayers } = require("../lithology.js");

const sample = (whole, dec, options = {}) => ({
    whole,
    dec,
    type: "SS",
    length: '18"',
    uscs: "SM",
    origin: "RESIDUUM",
    consistency: "MEDIUM DENSE",
    ...options
});

const build = (boring) => buildLithologyLayers(boring, (soilSample) => soilSample.consistency);

test("surface thickness establishes the soil handoff and bulk samples are excluded", () => {
    const result = build({
        id: "BH-1",
        surfaceConditions: [{ thickness: "7", type: "Topsoil", remarks: "" }],
        samples: [
            sample(0, "0.0", { type: "BULK", uscs: "CL" }),
            sample(1, "0.0", { length: '12"', origin: "" }),
            sample(2, "0.0", { length: '12"', uscs: "CL", consistency: "STIFF" })
        ],
        totalDepth: "4"
    });

    assert.equal(result.layers.length, 3);
    assert.equal(result.layers[0].LayerType, "Surface");
    assert.equal(result.layers[0].TopDepthFt, 0);
    assert.equal(result.layers[0].BottomDepthFt, 7 / 12);
    assert.equal(result.layers[1].TopDepthFt, 7 / 12);
    assert.equal(result.layers[1].BottomDepthFt, 2);
    assert.equal(result.layers[1].SampleReferences, "SS-01");
    assert.equal(result.layers[1].Origin, "");
    assert.equal(result.layers[2].TopDepthFt, 2);
    assert.equal(result.layers[2].BottomDepthFt, 4);
});

test("stacks multiple surface items before handing off to the first non-bulk soil sample", () => {
    const result = build({
        id: "BH-SURF",
        surfaceConditions: [
            { thickness: "3", type: "Topsoil" },
            { thickness: "4", type: "Coarse base stone" }
        ],
        samples: [
            sample(1, "0.0", { type: "BULK", length: '48"' }),
            sample(1, "0.0", { length: '18"', uscs: "SM", origin: "ALLUVIUM" })
        ],
        totalDepth: "0.0"
    });

    assert.equal(result.layers.length, 3);
    assert.equal(result.layers[0].BottomDepthFt, 0.25);
    assert.equal(result.layers[1].TopDepthFt, 0.25);
    assert.ok(Math.abs(result.layers[1].BottomDepthFt - 7 / 12) < 1e-9);
    assert.equal(result.layers[2].TopDepthFt, 7 / 12);
    assert.equal(result.layers[2].BottomDepthFt, 2.5);
    assert.equal(result.layers[2].SampleReferences, "SS-01");
});

test("merges eligible adjacent samples and deduplicates descriptive fields", () => {
    const result = build({
        id: "BH-2",
        samples: [
            sample(0, "0.0", { type: "ST", length: '18"', consistency: "LOOSE", colors: ["Gray"] }),
            sample(1, "0.6", { type: "SS", length: '18"', origin: "", consistency: "DENSE", colors: ["gray", "Tan"] })
        ],
        refusalDepth: "4"
    });

    assert.equal(result.layers.length, 1);
    assert.equal(result.layers[0].TopDepthFt, 0);
    assert.equal(result.layers[0].BottomDepthFt, 4);
    assert.equal(result.layers[0].SampleCount, 2);
    assert.equal(result.layers[0].SampleReferences, "ST-01, SS-01");
    assert.equal(result.layers[0].Origin, "RESIDUUM");
    assert.equal(result.layers[0].Color, "Gray; Tan");
});

test("applies the two-class merge rule pairwise between adjacent samples", () => {
    const result = build({
        id: "BH-CHAIN",
        samples: [
            sample(0, "0.0", { uscs: "CL", consistency: "VERY SOFT" }),
            sample(1, "0.6", { uscs: "CL", consistency: "MEDIUM STIFF" }),
            sample(3, "0", { uscs: "CL", consistency: "VERY STIFF" })
        ],
        totalDepth: "5"
    });

    assert.equal(result.layers.length, 1);
    assert.equal(result.layers[0].SampleCount, 3);
    assert.equal(result.layers[0].Consistency, "VERY SOFT; MEDIUM STIFF; VERY STIFF");
});

test("keeps samples with missing classification separate and uses the overlap midpoint", () => {
    const result = build({
        id: "BH-3",
        samples: [
            sample(0, "0.0", { length: '24"' }),
            sample(1, "0.0", { length: '24"', uscs: "" })
        ],
        totalDepth: "4"
    });

    assert.equal(result.layers.length, 2);
    assert.equal(result.layers[0].BottomDepthFt, 1.5);
    assert.equal(result.layers[1].TopDepthFt, 1.5);
    assert.equal(result.layers[1].BottomDepthFt, 4);
    assert.ok(result.warnings.some((warning) => warning.Record === "SS-02"));
});

test("keeps an unmergeable middle sample within its own interval and flags it", () => {
    const result = build({
        id: "BH-MISSING",
        samples: [
            sample(0, "0.0", { length: '18"', uscs: "SM", consistency: "DENSE" }),
            sample(3, "0.0", { length: '18"', uscs: "ML", consistency: "" }),
            sample(6, "0.0", { length: '18"', uscs: "SM", consistency: "DENSE" })
        ],
        totalDepth: "8"
    });

    assert.equal(result.layers.length, 3);
    assert.equal(result.layers[1].TopDepthFt, 3);
    assert.equal(result.layers[1].BottomDepthFt, 4.5);
    assert.ok(result.warnings.some((warning) => warning.Record === "SS-02"));
});

test("hands an unmergeable final soil layer directly to the top of rock", () => {
    const result = build({
        id: "BH-MISSING-ROCK",
        samples: [
            sample(0, "0.0", { length: '18"', uscs: "SM", consistency: "DENSE" }),
            sample(3, "0.0", { length: '18"', uscs: "", consistency: "DENSE" })
        ],
        rockSamples: [{ whole: 4, dec: "0.5", runLength: "2", rockType: "LIMESTONE" }],
        totalDepth: "6"
    });

    assert.equal(result.layers[1].TopDepthFt, 3);
    assert.equal(result.layers[1].BottomDepthFt, 4.5);
    assert.equal(result.layers[2].TopDepthFt, 4.5);
    assert.equal(result.layers[2].LayerType, "Rock");
});

test("termination depth clips soil before a deeper rock run", () => {
    const result = build({
        id: "BH-ROCK-AFTER-TERMINATION",
        samples: [sample(3, "0.0", { length: '24"', uscs: "", consistency: "DENSE" })],
        rockSamples: [{ whole: 4, dec: "0.25", runLength: "2", rockType: "SHALE" }],
        totalDepth: "4"
    });

    assert.equal(result.layers.length, 1);
    assert.equal(result.layers[0].BottomDepthFt, 4);
});

test("refusal or termination at an unmergeable sample bottom preserves the handoff", () => {
    const makeBoring = (depthField) => ({
        id: "BH-MISSING-DEPTH",
        samples: [sample(3, "0.0", { length: '18"', uscs: "", consistency: "DENSE" })],
        [depthField]: "4.5"
    });
    const refusal = build({ ...makeBoring("refusalDepth"), totalDepth: "6" });
    const termination = build(makeBoring("totalDepth"));

    assert.equal(refusal.layers.length, 1);
    assert.equal(refusal.layers[0].TopDepthFt, 3);
    assert.equal(refusal.layers[0].BottomDepthFt, 4.5);
    assert.equal(termination.layers.length, 1);
    assert.equal(termination.layers[0].BottomDepthFt, 4.5);
});

test("snaps a gapped boundary to a one-foot increment when layer thickness allows", () => {
    const result = build({
        id: "BH-4",
        samples: [
            sample(0, "0.0", { length: '18"', uscs: "SM" }),
            sample(3, "0.0", { length: '12"', uscs: "CL" })
        ],
        totalDepth: "5"
    });

    assert.equal(result.layers.length, 2);
    assert.equal(result.layers[0].BottomDepthFt, 2);
    assert.equal(result.layers[1].TopDepthFt, 2);
});

test("snaps the specified 2.0-3.5 and 6.5-8.0 foot gap to 5.0 feet", () => {
    const result = build({
        id: "BH-4C",
        samples: [
            sample(2, "0.0", { length: '18"', uscs: "SM" }),
            sample(6, "0.5", { length: '18"', uscs: "CL" })
        ],
        totalDepth: "8"
    });

    assert.equal(result.layers.length, 2);
    assert.equal(result.layers[0].BottomDepthFt, 5);
    assert.equal(result.layers[1].TopDepthFt, 5);
});

test("uses a half-foot snap when a full-foot snap would leave a thin layer", () => {
    const result = build({
        id: "BH-4B",
        samples: [
            sample(0, "0.0", { length: '7.2"', uscs: "SM" }),
            sample(1, "0.1", { length: '8.4"', uscs: "CL" })
        ],
        totalDepth: "2"
    });

    assert.equal(result.layers.length, 2);
    assert.equal(result.layers[0].BottomDepthFt, 1);
    assert.equal(result.layers[1].TopDepthFt, 1);
});

test("uses a flush boundary when snapping would create a thin layer", () => {
    const result = build({
        id: "BH-4A",
        samples: [
            sample(0, "0.0", { length: '2.4"', uscs: "SM" }),
            sample(0, "0.5", { length: '2.4"', uscs: "CL" })
        ],
        totalDepth: "1"
    });

    assert.equal(result.layers.length, 2);
    assert.ok(Math.abs(result.layers[0].BottomDepthFt - 0.2) < 1e-9);
    assert.ok(Math.abs(result.layers[1].TopDepthFt - 0.2) < 1e-9);
});

test("merges matching rock runs and clips the final layer at total depth", () => {
    const result = build({
        id: "BH-5",
        samples: [sample(0, "0.0", { length: '12"' })],
        rockSamples: [
            { whole: 2, dec: "0.0", runLength: "2", rockType: "LIMESTONE" },
            { whole: 4, dec: "0.0", runLength: "3", rockType: "limestone" }
        ],
        totalDepth: "5"
    });

    assert.equal(result.layers.length, 2);
    assert.equal(result.layers[0].BottomDepthFt, 2);
    assert.equal(result.layers[1].LayerType, "Rock");
    assert.equal(result.layers[1].TopDepthFt, 2);
    assert.equal(result.layers[1].BottomDepthFt, 5);
    assert.equal(result.layers[1].RockType, "LIMESTONE");
});

test("extends the final soil layer to refusal when no rock runs are present", () => {
    const result = build({
        id: "BH-6",
        samples: [sample(0, "0.0", { length: '12"' })],
        refusalDepth: "3.5",
        totalDepth: "5"
    });

    assert.equal(result.layers.length, 1);
    assert.equal(result.layers[0].BottomDepthFt, 3.5);
});

test("uses refusal depth in preference to termination depth when no rock runs exist", () => {
    const result = build({
        id: "BH-7",
        samples: [sample(0, "0.0", { length: '12"' })],
        refusalDepth: "4",
        totalDepth: "3"
    });

    assert.equal(result.layers.length, 1);
    assert.equal(result.layers[0].BottomDepthFt, 4);
});

test("treats the app's zero-depth default as an unset optional depth", () => {
    const result = build({
        id: "BH-8",
        samples: [sample(0, "0.0")],
        totalDepth: "0.0"
    });

    assert.equal(result.layers.length, 1);
    assert.equal(result.layers[0].BottomDepthFt, 1.5);
});
