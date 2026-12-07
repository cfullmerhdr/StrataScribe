const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

require("../openground-unit-mappings.js");
const { buildOpenGroundCsvFiles, zipFiles, CSV_HEADERS } = require("../openground.js");

const decodeCsv = (file) => {
    const source = Buffer.from(file.content).toString("utf8").replace(/^\uFEFF/, "").trimEnd();
    const rows = [];
    let row = [];
    let value = "";
    let quoted = false;
    for (let index = 0; index < source.length; index += 1) {
        const character = source[index];
        if (quoted && character === '"' && source[index + 1] === '"') {
            value += '"';
            index += 1;
        } else if (character === '"') {
            quoted = !quoted;
        } else if (!quoted && character === ",") {
            row.push(value);
            value = "";
        } else if (!quoted && character === "\n") {
            row.push(value.replace(/\r$/, ""));
            rows.push(row);
            row = [];
            value = "";
        } else {
            value += character;
        }
    }
    if (row.length || value) {
        row.push(value.replace(/\r$/, ""));
        rows.push(row);
    }
    return rows;
};

const fixture = () => ({
    id: "BH-01",
    rig: "CME-55",
    driller: "Alex",
    logger: "Riley",
    totalDepth: "20",
    offset: "4",
    direction: "NE",
    terminationReason: "Bedrock Reached",
    refusalType: "None",
    refusalDepth: "",
    gpsLat: "35.123456",
    gpsLon: "-88.123456",
    gpsAccuracy: "±5 ft",
    gpsElevation: "620.5 ft",
    startDate: "2026-04-08",
    endDate: "2026-04-08",
    methods: ["Hollow-Stem Auger (HSA)", "NQ Core"],
    additionalNotes: "Test boring",
    surfaceConditions: [{ thickness: "3", type: "Topsoil", remarks: "" }],
    gw: [
        { depth: "8", time: "ATD", customTime: "" },
        { depth: "", time: "N/A", customTime: "" }
    ],
    samples: [
        { whole: "3", dec: "0.0", type: "ST", length: "24", rec: "20", uscs: "CL", origin: "ALLUVIUM", b1: "", b2: "", b3: "", remarks: "" },
        { whole: "1", dec: "0.0", type: "SS", length: "18", rec: "16", uscs: "SM", origin: "ALLUVIUM", b1: "5", b2: "10", b3: "12", remarks: "Sample note" },
        { whole: "6", dec: "0.0", type: "BULK", length: "60", rec: "60", uscs: "", origin: "", b1: "", b2: "", b3: "", remarks: "" }
    ],
    rockSamples: [
        { whole: "10", dec: "0.0", runLength: "5", recovery: "4", rqd: "3", rockType: "LIMESTONE", remarks: "Core note" }
    ]
});

const makeExport = (boring) => buildOpenGroundCsvFiles({
    borings: [boring],
    computeN: (b2, b3) => Number(b2 || 0) + Number(b3 || 0),
    computeConsistencyDensity: () => "MEDIUM STIFF",
    buildLithologyLayers: () => ({
        layers: [
            {
                LayerType: "Soil",
                TopDepthFt: 0.25,
                BottomDepthFt: 10,
                Origin: "ALLUVIUM",
                USCS: "CL",
                Gradation: "",
                MajorModifier: "WITH SAND",
                MinorModifier: "TRACE SILT",
                Moisture: "MOIST",
                Color: "GRAY; LIGHT",
                Consistency: "MEDIUM STIFF",
                SampleReferences: "SS-01",
                RockType: "",
                Description: "ALLUVIUM | CL | MEDIUM STIFF"
            },
            {
                LayerType: "Rock",
                TopDepthFt: 10,
                BottomDepthFt: 15,
                Origin: "",
                USCS: "",
                RockType: "LIMESTONE",
                Description: "LIMESTONE; FRESH"
            }
        ],
        warnings: []
    }),
    normalizeGroundwaterObservationType: (value) => value,
    compareBoringIds: (a, b) => a.localeCompare(b)
});

test("builds all 15 CSV files, exact header-only templates, and unchanged UnitMappings", () => {
    const result = makeExport(fixture());
    assert.equal(result.files.length, 15);
    assert.deepEqual(result.files.map((file) => file.name).sort(), [
        ...Object.keys(CSV_HEADERS),
        "UnitMappings.csv"
    ].sort());

    for (const name of [
        "Liquid and Plastic Limit Tests.csv",
        "Moisture Content Tests.csv",
        "Particle Size Distribution Analysis - General.csv",
        "Static Cone Penetration General.csv",
        "Triaxial Tests - Total Stress - General.csv"
    ]) {
        assert.equal(decodeCsv(result.files.find((file) => file.name === name)).length, 1);
    }

    const sourcePath = path.join(__dirname, "..", "10450165 - 2026-12-01 1511 - Internal - 1", "UnitMappings.csv");
    const expectedMappings = fs.readFileSync(sourcePath);
    assert.deepEqual(Buffer.from(result.files.find((file) => file.name === "UnitMappings.csv").content), expectedMappings);
});

test("maps samples, SPT, Shelby and RC coring, locations, geology, and groundwater", () => {
    const result = makeExport(fixture());
    const file = (name) => decodeCsv(result.files.find((item) => item.name === name));

    const locations = file("Location Details.csv");
    assert.equal(locations.length, 2);
    const location = Object.fromEntries(locations[1].map((value, index) => [locations[0][index], value]));
    assert.equal(location["Location Type"], "BH");
    assert.equal(location.Status, "");
    assert.equal(location.Northing, "");
    assert.equal(location.Easting, "");
    assert.equal(location["Date Start"], "2026-04-08T00:00:00");
    assert.equal(location["Latitude Decimal"], "35.123456");

    const samples = file("Sample Information.csv");
    assert.equal(samples.length, 4);
    assert.deepEqual(samples.slice(1).map((row) => [row[2], row[3]]), [
        ["SS-01", "SS"],
        ["ST-01", "SH"],
        ["BULK-01", "BULK"]
    ]);

    const spt = file("Standard Penetration Test Results.csv");
    assert.equal(spt.length, 2);
    const sptRow = Object.fromEntries(spt[0].map((value, index) => [value, spt[1][index]]));
    assert.equal(sptRow["Test Number"], "SS-01");
    assert.equal(sptRow["N Value"], "22");
    assert.equal(sptRow["Percent Recovery"], "88.89");

    const coring = file("Coring Information.csv");
    assert.equal(coring.length, 3);
    const coringRows = coring.slice(1).map((row) => Object.fromEntries(coring[0].map((value, index) => [value, row[index]])));
    assert.deepEqual(coringRows.map((row) => row.Type), ["SH", "RC"]);
    assert.equal(coringRows[0].TCR, "83.33");
    assert.equal(coringRows[1].TCR, "80");
    assert.equal(coringRows[1].RQD, "60");

    const soilGeo = file("Field Geological Descriptions Soil.csv");
    assert.equal(soilGeo.length, 2);
    const soilRow = Object.fromEntries(soilGeo[0].map((value, index) => [value, soilGeo[1][index]]));
    assert.equal(soilRow.USCS, "CL");
    assert.equal(soilRow["Depositional Environment"], "Alluvium");
    assert.equal(soilRow["Primary Color1"], "Gray");
    assert.equal(soilRow["Color Shade1"], "Light");

    const geology = file("Field Geological Descriptions.csv");
    assert.equal(geology.length, 3);
    const strata = file("Stratum Detail Descriptions.csv");
    assert.equal(strata.length, 3);
    assert.match(strata[1][4], /Remarks: Sample note/);
    const water = file("Water Level.csv");
    assert.equal(water.length, 2);
    assert.equal(water[1][1], "At time of drilling");
    assert.equal(water[1][6], "8");
});

test("creates a valid ZIP directory with one entry per CSV", () => {
    const result = makeExport(fixture());
    const zip = zipFiles(result.files, new Date("2026-12-03T12:00:00Z"));
    const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
    assert.equal(view.getUint32(0, true), 0x04034B50);
    assert.equal(view.getUint32(zip.length - 22, true), 0x06054B50);
    assert.equal(view.getUint16(zip.length - 14, true), 15);
    assert.equal(view.getUint16(zip.length - 12, true), 15);
});
