(function (root) {
    "use strict";

    const numberOrNull = (value) => {
        if (value === null || value === undefined || String(value).trim() === "") return null;
        const number = Number.parseFloat(String(value).replace(/[^0-9.+-]/g, ""));
        return Number.isFinite(number) ? number : null;
    };

    const normalize = (value) => String(value || "").trim().replace(/\s+/g, " ").toUpperCase();

    const uniqueValues = (values) => {
        const seen = new Set();
        return values.reduce((result, value) => {
            const text = String(value || "").trim();
            const key = normalize(text);
            if (key && !seen.has(key)) {
                seen.add(key);
                result.push(text);
            }
            return result;
        }, []);
    };

    const valuesFrom = (value) => {
        if (Array.isArray(value)) return value;
        if (typeof value === "string") return value.split(",");
        return [];
    };

    const CONSISTENCY_RANKS = {
        "VERY LOOSE": { family: "granular", rank: 0 },
        "LOOSE": { family: "granular", rank: 1 },
        "MEDIUM DENSE": { family: "granular", rank: 2 },
        "DENSE": { family: "granular", rank: 3 },
        "VERY DENSE": { family: "granular", rank: 4 },
        "VERY SOFT": { family: "cohesive", rank: 0 },
        "SOFT": { family: "cohesive", rank: 1 },
        "MEDIUM STIFF": { family: "cohesive", rank: 2 },
        "STIFF": { family: "cohesive", rank: 3 },
        "VERY STIFF": { family: "cohesive", rank: 4 },
        "HARD": { family: "cohesive", rank: 5 }
    };

    const consistencyRank = (value) => CONSISTENCY_RANKS[normalize(value)] || null;

    const placeBoundary = (previous, next, previousLayerTop, nextLayerBottom) => {
        const layerTop = previousLayerTop === undefined ? previous.topFt : previousLayerTop;
        const layerBottom = nextLayerBottom === undefined ? next.bottomFt : nextLayerBottom;
        const difference = next.topFt - previous.bottomFt;
        if (Math.abs(difference) < 1e-9) return previous.bottomFt;
        if (difference < 0) return (previous.bottomFt + next.topFt) / 2;

        const midpoint = (previous.bottomFt + next.topFt) / 2;
        const oneFoot = Math.round(midpoint);
        if (
            oneFoot > previous.bottomFt &&
            oneFoot < next.topFt &&
            oneFoot - layerTop >= 1 &&
            layerBottom - oneFoot >= 1
        ) return oneFoot;

        const halfFoot = Math.round(midpoint * 2) / 2;
        if (
            halfFoot > previous.bottomFt &&
            halfFoot < next.topFt &&
            halfFoot - layerTop >= 0.5 &&
            layerBottom - halfFoot >= 0.5
        ) return halfFoot;

        return previous.bottomFt;
    };

    const canMerge = (previous, next) => {
        const previousUSCS = normalize(previous.sample.uscs);
        const nextUSCS = normalize(next.sample.uscs);
        const previousRank = consistencyRank(previous.consistency);
        const nextRank = consistencyRank(next.consistency);
        if (!previousUSCS || !nextUSCS || !previousRank || !nextRank) return false;
        if (previousUSCS !== nextUSCS || previousRank.family !== nextRank.family) return false;

        const previousOrigin = normalize(previous.sample.origin);
        const nextOrigin = normalize(next.sample.origin);
        if (previousOrigin && nextOrigin && previousOrigin !== nextOrigin) return false;
        return Math.abs(previousRank.rank - nextRank.rank) <= 2;
    };

    const buildSoilDescription = (samples, consistencies) => {
        const collect = (selector) => uniqueValues(samples.flatMap(selector));
        const origins = collect((sample) => [sample.origin]);
        const uscs = collect((sample) => [sample.uscs]);
        const gradations = collect((sample) => [sample.gradation]);
        const majorModifiers = collect((sample) => [sample.major]);
        const minorModifiers = collect((sample) => [sample.minor]);
        const moisture = collect((sample) => [sample.moisture]);
        const colors = collect((sample) => [
            ...valuesFrom(sample.colors),
            sample.shade
        ]);
        const consistency = uniqueValues(consistencies);

        const parts = [];
        if (origins.length) parts.push(origins.join("; "));
        if (uscs.length) parts.push(uscs.join("; "));
        if (consistency.length) parts.push(consistency.join("; "));
        if (gradations.length) parts.push(`Gradation: ${gradations.join("; ")}`);
        if (majorModifiers.length) parts.push(`Major modifier: ${majorModifiers.join("; ")}`);
        if (minorModifiers.length) parts.push(`Minor modifier: ${minorModifiers.join("; ")}`);
        if (moisture.length) parts.push(`Moisture: ${moisture.join("; ")}`);
        if (colors.length) parts.push(`Color: ${colors.join("; ")}`);
        return {
            origin: origins.join("; "),
            uscs: uscs.join("; "),
            consistency: consistency.join("; "),
            gradation: gradations.join("; "),
            majorModifier: majorModifiers.join("; "),
            minorModifier: minorModifiers.join("; "),
            moisture: moisture.join("; "),
            color: colors.join("; "),
            description: parts.join(" | ")
        };
    };

    const buildLithologyLayers = (boring, getConsistency) => {
        const layers = [];
        const warnings = [];
        const boringId = String((boring && boring.id) || "");
        const addWarning = (recordType, record, reason) => warnings.push({
            BoringID: boringId,
            RecordType: recordType,
            Record: record,
            Note: reason
        });
        const positiveDepth = (topFt, bottomFt) =>
            Number.isFinite(topFt) && Number.isFinite(bottomFt) && bottomFt > topFt;

        let surfaceBottomIn = 0;
        (Array.isArray(boring && boring.surfaceConditions) ? boring.surfaceConditions : [])
            .forEach((surface, index) => {
                const thicknessIn = numberOrNull(surface && surface.thickness);
                if (thicknessIn === null || thicknessIn <= 0) {
                    if (surface && String(surface.thickness || "").trim()) {
                        addWarning("Surface condition", index + 1, "Ignored because thickness is not positive.");
                    }
                    return;
                }

                const topFt = surfaceBottomIn / 12;
                surfaceBottomIn += thicknessIn;
                const bottomFt = surfaceBottomIn / 12;
                if (!positiveDepth(topFt, bottomFt)) return;
                const details = [surface.type, surface.remarks].filter((value) => String(value || "").trim());
                layers.push({
                    BoringID: boringId,
                    LayerType: "Surface",
                    TopDepthFt: topFt,
                    BottomDepthFt: bottomFt,
                    ThicknessFt: bottomFt - topFt,
                    Origin: "",
                    USCS: "",
                    Gradation: "",
                    MajorModifier: "",
                    MinorModifier: "",
                    Moisture: "",
                    Color: "",
                    Consistency: "",
                    RockType: "",
                    SampleCount: 0,
                    SampleReferences: "",
                    Description: details.join(" - ") || "Surface layer"
                });
            });

        const soilSamples = [];
        const sampleCounters = new Map();
        (Array.isArray(boring && boring.samples) ? boring.samples : []).forEach((sample, index) => {
            if (!sample || normalize(sample.type) === "BULK") return;
            const topFt = numberOrNull(sample.whole) === null || numberOrNull(sample.dec) === null
                ? null
                : numberOrNull(sample.whole) + numberOrNull(sample.dec);
            const lengthText = String(sample.length || "");
            const lengthIn = numberOrNull(lengthText);
            if (topFt === null || lengthIn === null || lengthIn <= 0) {
                addWarning("Soil sample", index + 1, "Ignored because its top depth or positive sample length is missing.");
                return;
            }
            const bottomFt = topFt + lengthIn / 12;
            if (!positiveDepth(topFt, bottomFt)) {
                addWarning("Soil sample", index + 1, "Ignored because it does not have a positive depth interval.");
                return;
            }

            const sampleType = normalize(sample.type) || "SAMPLE";
            soilSamples.push({
                sample,
                originalIndex: index,
                topFt,
                bottomFt,
                consistency: typeof getConsistency === "function" ? getConsistency(sample) : "",
                sampleType
            });
        });
        soilSamples.sort((a, b) => a.topFt - b.topFt || a.originalIndex - b.originalIndex);
        soilSamples.forEach((item) => {
            const nextNumber = (sampleCounters.get(item.sampleType) || 0) + 1;
            sampleCounters.set(item.sampleType, nextNumber);
            item.reference = `${item.sampleType}-${String(nextNumber).padStart(2, "0")}`;
        });

        const soilGroups = [];
        for (let index = 0; index < soilSamples.length; index += 1) {
            const current = soilSamples[index];
            const previous = soilSamples[index - 1];
            if (previous && canMerge(previous, current)) {
                soilGroups[soilGroups.length - 1].samples.push(current);
            } else {
                soilGroups.push({ samples: [current] });
            }
            if (!normalize(current.sample.uscs) || !consistencyRank(current.consistency)) {
                addWarning(
                    "Soil sample",
                    current.reference,
                    "Cannot merge because USCS or a recognized consistency/density class is missing."
                );
            }
        }

        const groupBoundaries = [];
        for (let index = 1; index < soilGroups.length; index += 1) {
            const previousGroup = soilGroups[index - 1].samples;
            const nextGroup = soilGroups[index].samples;
            groupBoundaries.push(placeBoundary(
                previousGroup[previousGroup.length - 1],
                nextGroup[0],
                previousGroup[0].topFt,
                nextGroup[nextGroup.length - 1].bottomFt
            ));
        }

        const rockRuns = [];
        (Array.isArray(boring && boring.rockSamples) ? boring.rockSamples : []).forEach((run, index) => {
            if (!run) return;
            const whole = numberOrNull(run.whole);
            const decimal = numberOrNull(run.dec);
            const topFt = whole === null || decimal === null ? null : whole + decimal;
            const lengthFt = numberOrNull(run.runLength);
            if (topFt === null || lengthFt === null || lengthFt <= 0) {
                addWarning("Rock run", index + 1, "Ignored because its top depth or positive run length is missing.");
                return;
            }
            rockRuns.push({
                run,
                originalIndex: index,
                topFt,
                bottomFt: topFt + lengthFt
            });
        });
        rockRuns.sort((a, b) => a.topFt - b.topFt || a.originalIndex - b.originalIndex);

        const rockGroups = [];
        rockRuns.forEach((current) => {
            const previous = rockGroups[rockGroups.length - 1];
            const previousType = previous && normalize(previous.runs[previous.runs.length - 1].run.rockType);
            const currentType = normalize(current.run.rockType);
            if (previous && previousType && currentType && previousType === currentType) {
                previous.runs.push(current);
            } else {
                rockGroups.push({ runs: [current] });
            }
        });

        const refusalDepthValue = numberOrNull(boring && boring.refusalDepth);
        const terminationDepthValue = numberOrNull(boring && boring.totalDepth);
        const refusalDepth = refusalDepthValue !== null && refusalDepthValue > 0 ? refusalDepthValue : null;
        const terminationDepth = terminationDepthValue !== null && terminationDepthValue > 0
            ? terminationDepthValue
            : null;
        const finalSoilDepth = rockGroups.length
            ? null
            : (refusalDepth !== null ? refusalDepth : terminationDepth);
        const firstRockDepth = rockGroups.length ? rockGroups[0].runs[0].topFt : null;

        soilGroups.forEach((group, groupIndex) => {
            const lastSample = group.samples[group.samples.length - 1];
            const firstSample = group.samples[0];
            const isUnmergeable = group.samples.length === 1 &&
                (!normalize(firstSample.sample.uscs) || !consistencyRank(firstSample.consistency));
            let topFt = groupIndex === 0
                ? (surfaceBottomIn > 0 ? surfaceBottomIn / 12 : firstSample.topFt)
                : groupBoundaries[groupIndex - 1];
            let bottomFt = groupIndex < soilGroups.length - 1
                ? groupBoundaries[groupIndex]
                : lastSample.bottomFt;

            if (isUnmergeable) {
                if (groupIndex > 0) topFt = Math.max(topFt, firstSample.topFt);
                if (groupIndex < soilGroups.length - 1) {
                    bottomFt = Math.min(bottomFt, lastSample.bottomFt);
                }
            }
            topFt = Math.max(topFt, surfaceBottomIn / 12);
            bottomFt = Math.max(bottomFt, surfaceBottomIn / 12);
            if (groupIndex === soilGroups.length - 1) {
                if (firstRockDepth !== null) {
                    bottomFt = firstRockDepth;
                } else if (finalSoilDepth !== null) {
                    bottomFt = finalSoilDepth;
                }
            }
            if (!positiveDepth(topFt, bottomFt)) return;

            const samples = group.samples.map((item) => item.sample);
            const consistencies = group.samples.map((item) => item.consistency);
            const attributes = buildSoilDescription(samples, consistencies);
            layers.push({
                BoringID: boringId,
                LayerType: "Soil",
                TopDepthFt: topFt,
                BottomDepthFt: bottomFt,
                ThicknessFt: bottomFt - topFt,
                Origin: attributes.origin,
                USCS: attributes.uscs,
                Gradation: attributes.gradation,
                MajorModifier: attributes.majorModifier,
                MinorModifier: attributes.minorModifier,
                Moisture: attributes.moisture,
                Color: attributes.color,
                Consistency: attributes.consistency,
                RockType: "",
                SampleCount: group.samples.length,
                SampleReferences: group.samples.map((item) => item.reference).join(", "),
                Description: attributes.description || "Soil classification not recorded"
            });
        });

        rockGroups.forEach((group, groupIndex) => {
            const firstRun = group.runs[0];
            const lastRun = group.runs[group.runs.length - 1];
            let topFt = firstRun.topFt;
            let bottomFt = lastRun.bottomFt;
            if (groupIndex === rockGroups.length - 1 && terminationDepth !== null) {
                bottomFt = Math.min(bottomFt, terminationDepth);
            }
            if (!positiveDepth(topFt, bottomFt)) return;

            const rockTypes = uniqueValues(group.runs.map((item) => item.run.rockType));
            const descriptions = uniqueValues(group.runs.flatMap((item) => {
                const run = item.run;
                return [
                    run.rockType,
                    ...valuesFrom(run.shade),
                    ...valuesFrom(run.colors),
                    ...valuesFrom(run.weathering),
                    ...valuesFrom(run.grainSize),
                    ...valuesFrom(run.grainShape),
                    ...valuesFrom(run.strength),
                    ...valuesFrom(run.bedding),
                    run.jointType,
                    run.jointSpacing,
                    run.jointPersistence,
                    run.jointRoughness,
                    run.jointGeometry,
                    run.jointAperture,
                    run.jointFilling,
                    run.gwCondition,
                    ...(Array.isArray(run.descriptors) ? run.descriptors : [])
                ];
            }));
            layers.push({
                BoringID: boringId,
                LayerType: "Rock",
                TopDepthFt: topFt,
                BottomDepthFt: bottomFt,
                ThicknessFt: bottomFt - topFt,
                Origin: "",
                USCS: "",
                Gradation: "",
                MajorModifier: "",
                MinorModifier: "",
                Moisture: "",
                Color: "",
                Consistency: "",
                RockType: rockTypes.join("; "),
                SampleCount: 0,
                SampleReferences: "",
                Description: descriptions.join("; ") || "Rock type not recorded"
            });
        });

        const depthLimit = rockGroups.length ? terminationDepth : finalSoilDepth;
        const clippedLayers = layers
            .map((layer) => {
                const topFt = Math.max(layer.TopDepthFt, 0);
                const bottomFt = depthLimit === null
                    ? layer.BottomDepthFt
                    : Math.min(layer.BottomDepthFt, depthLimit);
                return {
                    ...layer,
                    TopDepthFt: topFt,
                    BottomDepthFt: bottomFt,
                    ThicknessFt: bottomFt - topFt
                };
            })
            .filter((layer) => positiveDepth(layer.TopDepthFt, layer.BottomDepthFt))
            .sort((a, b) => a.TopDepthFt - b.TopDepthFt || a.BottomDepthFt - b.BottomDepthFt);

        return { layers: clippedLayers, warnings };
    };

    if (typeof module !== "undefined" && module.exports) {
        module.exports = { buildLithologyLayers };
    } else {
        root.buildLithologyLayers = buildLithologyLayers;
    }
}(typeof globalThis !== "undefined" ? globalThis : this));
