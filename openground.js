(function (root) {
    "use strict";

    const CSV_HEADERS = {
        "Coring Information.csv": [
            "Location ID", "Shift ID", "Depth Top", "Depth Base", "Run Number", "Type",
            "Recovery Length", "TCR", "SCR Length", "SCR", "RQD Length", "RQD",
            "Diameter", "Duration", "Remarks", "Pressure", "Depth Midpoint",
            "Pressure Min", "Pressure Max"
        ],
        "Depth Related Exploratory Hole Information.csv": [
            "Drilling Rods", "Location ID", "Shift ID", "Depth Top", "Depth Base",
            "Type", "Date Time Start", "Date Time End", "Driller Name", "Equipment",
            "Shoring Used", "Pit Stability", "Pit Length", "Pit Width", "Drill Bit Used",
            "Bit Condition", "Barrel Type", "Drill Bit Size", "Drilling Platform Number",
            "Barrel Length", "Logger", "Remarks", "Method", "Drilling Contractor",
            "Drill Bit Info Reported"
        ],
        "Field Geological Descriptions.csv": [
            "Location ID", "Shift ID", "Depth Top", "Depth Base", "Description",
            "Legend Code", "Geology Code", "USCS", "Geology Code 2", "Boundary"
        ],
        "Field Geological Descriptions Soil.csv": [
            "Location ID", "Shift ID", "First Constituent", "Second Constituent",
            "Third Constituent", "Fourth Constituent", "Depth Top", "Depth Base",
            "Graphic", "Surface Layer", "Depositional Environment", "Primary Consistency",
            "Secondary Consistency", "Color Shade1", "Secondary Color1", "Primary Color1",
            "Color Conjunction", "Color Shade2", "Secondary Color2", "Primary Color2",
            "Secondary Major Constituent", "Primary Major Constituent", "USCS",
            "USCS Group Name", "Minor Percent1", "Minor Constituent1", "Minor Percent2",
            "Minor Constituent2", "Minor Percent3", "Minor Constituent3",
            "Geologic Formation", "Additional Description", "AASHTO", "Percent Gravel",
            "Percent Sand", "Percent Fines", "Munsell Color", "Secondary Munsell Color",
            "Gradation", "Angularity", "Grain Size", "Primary Moisture",
            "Secondary Moisture", "Structure", "Plasticity", "Dilatancy", "Toughness",
            "Dry Strength", "Odor", "Cementation", "Compressibility", "Staining",
            "HCL Reaction", "Tertiary Major Constituent", "Hardness", "Shape",
            "Angularity Sand", "Angularity Gravel", "Grain Size Sand", "Grain Size Gravel",
            "Hardness Sand", "Hardness Gravel", "Shape Sand", "Shape Gravel",
            "Max Grain Size", "Mineralogy", "Percent Boulders", "Percent Cobbles",
            "Shape Cobbles", "Shape Boulders", "Hardness Cobbles", "Hardness Boulders",
            "Angularity Boulders", "Angularity Cobbles", "Fines", "Discontinuity",
            "Bedding", "Munsell Conjunction", "Rock Type Gravel", "Rock Type Cobbles",
            "Rock Type Boulders", "Organic", "USCS Calculated", "USCS Group Name Calculated"
        ],
        "Liquid and Plastic Limit Tests.csv": [
            "Depth Top", "Sample Reference", "Type", "Location ID", "Shift ID", "Sample ID",
            "USCS Symbol", "Specimen Reference", "Depth Specimen Top", "Specimen Description",
            "Liquid Limit", "Plastic Limit", "Plastic Limit value", "Non Plastic",
            "Plasticity Index", "Method", "Laboratory Name", "Status"
        ],
        "Location Details.csv": [
            "Reference", "Location ID", "Cluster name", "Location Type", "Status",
            "Refusal Depth", "Refusal Type", "Low Water Datum Elevation", "Gage Reading",
            "Barge Deck Height", "Northing", "Easting", "Elevation", "Location Accuracy",
            "Latitude Decimal", "Longitude Decimal", "Remarks", "Final Depth", "Well Cap",
            "Date Start", "Location Purpose", "Termination Reason", "Date End", "Phase",
            "Alignment ID", "Offset", "Station", "Backfill Method", "Hammer Type",
            "Checked by", "Checked Date", "Approved by", "Hammer Efficiency",
            "Hammer Efficiency Measured", "Hammer Weight", "Drop Height", "Depth To Mudline"
        ],
        "Moisture Content Tests.csv": [
            "Depth Top", "Sample Reference", "Type", "Location ID", "Shift ID", "Sample ID",
            "Specimen Reference", "Depth Specimen Top", "Specimen Description",
            "Specimen Preparation", "Moisture Content", "Drying Temperature",
            "Stabiliser Amount", "Stabiliser Type", "Moisture Content Natural",
            "Assumed Reason", "Remarks", "Method", "Laboratory Name",
            "Accredition Reference", "Status"
        ],
        "Particle Size Distribution Analysis - General.csv": [
            "Depth Top", "Sample Reference", "Type", "Location ID", "Shift ID", "Sample ID",
            "USCS Symbol", "USCS Group Name", "AASHTO Classification",
            "AASHTO Group Index", "Specimen Reference", "Depth Specimen Top",
            "Specimen Description", "Specimen Preparation", "Uniformity Coefficient",
            "Curvature Coefficient", "Percentage Cobbles", "Percentage Gravel",
            "Percentage Sand", "Percentage Fine Sand", "Percentage Coarse Sand",
            "Percentage Silt", "D10", "Percentage Clay", "D15", "Percentage Fines",
            "D30", "Remarks", "D50", "Method", "D60", "Laboratory Name",
            "Accredition Reference", "D85", "Status", "AASHTO Percentage Gravel",
            "AASHTO Percentage Coarse Sand"
        ],
        "Sample Information.csv": [
            "Depth Top", "Depth Base", "Sample Reference", "Type", "Location ID", "Shift ID",
            "Sample ID", "Depth Midpoint", "Sample Record Link"
        ],
        "Standard Penetration Test Results.csv": [
            "Location ID", "Shift ID", "Depth Top", "Depth Base", "Test Number",
            "Test Type", "Recovery Length", "Percent Recovery", "Blows Seating 1",
            "Blows Main 1", "Blows Main 2", "Blows Main 3", "N Value",
            "N-Value Reported", "N Value Manual", "BlowCounts", "Self Weight Penetration",
            "Hammer Serial Number", "N60", "SPT Resistance", "Remarks", "Depth Midpoint"
        ],
        "Static Cone Penetration General.csv": [
            "Location ID", "Shift ID", "Test Number", "Test Type", "Cone Reference",
            "Assumed Total Density", "Surface Area", "File Name", "Filter Material",
            "Friction Reducer Used", "Depth Groundwater", "Shear Wave Source Offset",
            "Depth Water Original", "Shear Wave Geophone Offset", "Remarks",
            "SBT Fr Normalized MAI", "SBT Bq Normalized MAI", "SBT Rf MAI",
            "Subcontractor", "Method", "SBT BQ MAI", "Cone Area Ratio",
            "FR Moving Average Interval"
        ],
        "Stratum Detail Descriptions.csv": [
            "Location ID", "Shift ID", "Depth Top", "Depth Base", "Description"
        ],
        "Triaxial Tests - Total Stress - General.csv": [
            "Depth Top", "Sample Reference", "Type", "Location ID", "Shift ID", "Sample ID",
            "Specimen Reference", "Depth Specimen Top", "Specimen Description",
            "Specimen Preparation", "Test Type", "Specimen Condition", "Remarks", "Method",
            "Laboratory Name", "Accredition Reference", "Status",
            "Undrained Shear Strength", "Cohesion intercept", "Angle of friction"
        ],
        "Water Level.csv": [
            "Casing Depth", "Reading Event", "Date and Time", "Location ID", "Shift ID",
            "Hours After", "Depth", "Notes", "Cave in Depth"
        ]
    };

    const USCS_GROUP_NAMES = {
        "CL": "LEAN CLAY",
        "CH": "FAT CLAY",
        "CL-ML": "SILTY CLAY",
        "ML": "SILT",
        "MH": "ELASTIC SILT",
        "OL": "ORGANIC SILT/CLAY",
        "OH": "ORGANIC SILT/CLAY",
        "PT": "PEAT",
        "SW": "WELL-GRADED SAND",
        "SP": "POORLY GRADED SAND",
        "SM": "SILTY SAND",
        "SC": "CLAYEY SAND",
        "SW-SM": "WELL-GRADED SAND WITH SILT",
        "SW-SC": "WELL-GRADED SAND WITH CLAY",
        "SP-SM": "POORLY GRADED SAND WITH SILT",
        "SP-SC": "POORLY GRADED SAND WITH CLAY",
        "GW": "WELL-GRADED GRAVEL",
        "GP": "POORLY GRADED GRAVEL",
        "GM": "SILTY GRAVEL",
        "GC": "CLAYEY GRAVEL",
        "GW-GM": "WELL-GRADED GRAVEL WITH SILT",
        "GW-GC": "WELL-GRADED GRAVEL WITH CLAY",
        "GP-GM": "POORLY GRADED GRAVEL WITH SILT",
        "GP-GC": "POORLY GRADED GRAVEL WITH CLAY"
    };

    const EMPTY_HEADERS = {
        "Liquid and Plastic Limit Tests.csv": true,
        "Moisture Content Tests.csv": true,
        "Particle Size Distribution Analysis - General.csv": true,
        "Static Cone Penetration General.csv": true,
        "Triaxial Tests - Total Stress - General.csv": true
    };

    const text = (value) => value === null || value === undefined ? "" : String(value).trim();
    const number = (value) => {
        const raw = text(value);
        if (!raw) return null;
        const match = raw.match(/-?\d+(?:\.\d+)?/);
        if (!match) return null;
        const parsed = Number(match[0]);
        return Number.isFinite(parsed) ? parsed : null;
    };
    const fixed = (value, places) => {
        if (value === null || value === undefined || !Number.isFinite(Number(value))) return "";
        return Number(Number(value).toFixed(places)).toString();
    };
    const depth = (whole, decimal) => {
        const feet = number(whole);
        const fraction = text(decimal) ? number(decimal) : 0;
        return feet === null || fraction === null ? null : feet + fraction;
    };
    const intervalBottom = (top, length) => top === null || length === null || length <= 0
        ? null
        : top + length;
    const percentage = (part, whole) => part === null || whole === null || whole <= 0
        ? ""
        : fixed((part / whole) * 100, 2);
    const titleCase = (value) => text(value).toLowerCase().replace(/\b([a-z])/g, (match) => match.toUpperCase());
    const splitValues = (value) => text(value).split(";").map((item) => item.trim()).filter(Boolean);
    const unique = (values) => {
        const seen = new Set();
        return values.filter((value) => {
            const key = text(value).toUpperCase();
            if (!key || seen.has(key)) return false;
            seen.add(key);
            return true;
        });
    };
    const listValues = (value) => {
        if (Array.isArray(value)) return value.map(text).filter(Boolean);
        return text(value).split(/[;,]/).map((item) => item.trim()).filter(Boolean);
    };
    const rockRunDetails = (run) => {
        const details = listValues(run && run.descriptors).map((value) => `Descriptor: ${value}`);
        const anomalies = Array.isArray(run && run.anomalies) ? run.anomalies : [];
        anomalies.forEach((anomaly) => {
            if (!anomaly) return;
            const parts = [text(anomaly.type)];
            if (text(anomaly.topDepth)) parts.push(`at ${text(anomaly.topDepth)} ft`);
            if (text(anomaly.length)) parts.push(`for ${text(anomaly.length)} ft`);
            if (text(anomaly.otherRemark)) parts.push(text(anomaly.otherRemark));
            if (parts.some(Boolean)) details.push(`Anomaly: ${parts.filter(Boolean).join(" ")}`);
        });
        if (text(run && run.remarks)) details.push(`Remarks: ${text(run.remarks)}`);
        return unique(details);
    };
    const dateTimeAtMidnight = (value) => {
        const date = text(value);
        if (!date) return "";
        const match = date.match(/^(\d{4}-\d{2}-\d{2})(?:T.*)?$/);
        return match ? `${match[1]}T00:00:00` : "";
    };
    const csvCell = (value) => `"${String(value === null || value === undefined ? "" : value).replace(/"/g, '""')}"`;
    const serializeCsv = (headers, rows) => `\uFEFF${[headers, ...rows.map((row) => headers.map((header) => row[header] ?? ""))]
        .map((row) => row.map(csvCell).join(",")).join("\r\n")}\r\n`;
    const readUnitMappingsBytes = () => {
        const base64 = root.OpenGroundUnitMappingsBase64;
        if (!base64) {
            throw new Error("OpenGround unit mapping template is unavailable.");
        }
        if (typeof root.atob === "function") {
            const binary = root.atob(base64);
            return Uint8Array.from(binary, (character) => character.charCodeAt(0));
        }
        if (typeof Buffer !== "undefined") {
            return Uint8Array.from(Buffer.from(base64, "base64"));
        }
        throw new Error("Base64 decoding is unavailable.");
    };
    const compareDepth = (a, b) => {
        const aDepth = a === null ? Number.POSITIVE_INFINITY : a;
        const bDepth = b === null ? Number.POSITIVE_INFINITY : b;
        return aDepth - bDepth;
    };

    const dateAndTimeForEvent = (value) => {
        const key = text(value).toLowerCase();
        const eventNames = {
            "atd": "At time of drilling",
            "ad": "After drilling",
            "next day": "Next Day",
            "after coring": "After Coring",
            "after rotary wash": "After Rotary Wash",
            "cave in": "Cave in"
        };
        return eventNames[key] || "";
    };

    const buildOpenGroundCsvFiles = (options) => {
        const input = options || {};
        const allBorings = Array.isArray(input.borings) ? input.borings : [];
        const computeN = typeof input.computeN === "function" ? input.computeN : (() => "");
        const computeConsistencyDensity = typeof input.computeConsistencyDensity === "function"
            ? input.computeConsistencyDensity
            : (() => "");
        const buildLithologyLayers = typeof input.buildLithologyLayers === "function"
            ? input.buildLithologyLayers
            : (() => ({ layers: [], warnings: [] }));
        const normalizeGroundwaterObservationType = typeof input.normalizeGroundwaterObservationType === "function"
            ? input.normalizeGroundwaterObservationType
            : ((value) => text(value));
        const compareBoringIds = typeof input.compareBoringIds === "function"
            ? input.compareBoringIds
            : ((a, b) => text(a).localeCompare(text(b), undefined, { numeric: true }));

        const hasData = (boring) => {
            if (!boring) return false;
            return Boolean(
                number(boring.totalDepth) > 0 ||
                number(boring.refusalDepth) !== null ||
                text(boring.rig) || text(boring.driller) || text(boring.logger) ||
                text(boring.additionalNotes) || text(boring.gpsLat) || text(boring.gpsLon) ||
                text(boring.gpsElevation) || text(boring.startDate) || text(boring.endDate) ||
                (Array.isArray(boring.methods) && boring.methods.length) ||
                (Array.isArray(boring.surfaceConditions) && boring.surfaceConditions.length) ||
                (Array.isArray(boring.samples) && boring.samples.length) ||
                (Array.isArray(boring.rockSamples) && boring.rockSamples.length) ||
                (Array.isArray(boring.gw) && boring.gw.some((gw) => gw &&
                    (text(gw.depth) || (text(gw.time) && text(gw.time) !== "N/A") || text(gw.customTime))))
            );
        };
        const borings = allBorings.filter(hasData).slice().sort((a, b) => compareBoringIds(a.id, b.id));
        const locationRows = [];
        const holeRows = [];
        const sampleRows = [];
        const sptRows = [];
        const coringRows = [];
        const geologyRows = [];
        const soilGeologyRows = [];
        const stratumRows = [];
        const waterRows = [];
        const warnings = [];
        const warningSet = new Set();
        const addWarning = (message) => {
            if (!warningSet.has(message)) {
                warningSet.add(message);
                warnings.push(message);
            }
        };

        const sampleReferencesByBoring = new Map();
        borings.forEach((boring) => {
            const sampleEntries = (Array.isArray(boring.samples) ? boring.samples : [])
                .map((sample, index) => ({ sample, index, top: depth(sample.whole, sample.dec) }))
                .sort((a, b) => compareDepth(a.top, b.top) || a.index - b.index);
            const counts = new Map();
            const references = new Map();
            sampleEntries.forEach(({ sample }) => {
                const sourceType = text(sample.type).toUpperCase();
                const referenceType = sourceType || "SAMPLE";
                const next = (counts.get(referenceType) || 0) + 1;
                counts.set(referenceType, next);
                references.set(sample, `${referenceType}-${String(next).padStart(2, "0")}`);
                if (!["SS", "ST"].includes(sourceType)) {
                    addWarning(`${boring.id || "Boring"}: sample type "${sourceType || "(blank)"}" is exported as entered; confirm the OpenGround type code.`);
                }
            });
            sampleReferencesByBoring.set(boring, references);
        });

        const formatDate = (value) => dateTimeAtMidnight(value);
        borings.forEach((boring) => {
            const locationId = text(boring.id);
            const totalDepth = number(boring.totalDepth);
            const refusalType = text(boring.refusalType).toLowerCase() === "none" ? "" : text(boring.refusalType);
            const locationRemarks = [text(boring.additionalNotes)]
                .concat(text(boring.direction) && text(boring.direction) !== "N/A"
                    ? [`Offset direction: ${text(boring.direction)}`]
                    : [])
                .filter(Boolean).join(" | ");

            locationRows.push({
                "Reference": "",
                "Location ID": locationId,
                "Cluster name": "",
                "Location Type": "BH",
                "Status": "",
                "Refusal Depth": fixed(number(boring.refusalDepth), 2),
                "Refusal Type": refusalType,
                "Low Water Datum Elevation": "",
                "Gage Reading": "",
                "Barge Deck Height": "",
                "Northing": "",
                "Easting": "",
                "Elevation": fixed(number(boring.gpsElevation), 2),
                "Location Accuracy": text(boring.gpsAccuracy),
                "Latitude Decimal": fixed(number(boring.gpsLat), 6),
                "Longitude Decimal": fixed(number(boring.gpsLon), 6),
                "Remarks": locationRemarks,
                "Final Depth": fixed(totalDepth !== null && totalDepth > 0 ? totalDepth : null, 2),
                "Well Cap": "",
                "Date Start": formatDate(boring.startDate),
                "Location Purpose": "",
                "Termination Reason": text(boring.terminationReason),
                "Date End": formatDate(boring.endDate),
                "Phase": "",
                "Alignment ID": "",
                "Offset": fixed(number(boring.offset), 2),
                "Station": "",
                "Backfill Method": "",
                "Hammer Type": "",
                "Checked by": "",
                "Checked Date": "",
                "Approved by": "",
                "Hammer Efficiency": "",
                "Hammer Efficiency Measured": "",
                "Hammer Weight": "",
                "Drop Height": "",
                "Depth To Mudline": ""
            });

            if (
                (totalDepth !== null && totalDepth > 0) ||
                text(boring.rig) ||
                (Array.isArray(boring.methods) && boring.methods.length > 0)
            ) {
                holeRows.push({
                    "Drilling Rods": "",
                    "Location ID": locationId,
                    "Shift ID": "",
                    "Depth Top": "0.00",
                    "Depth Base": fixed(totalDepth !== null && totalDepth > 0 ? totalDepth : null, 2),
                    "Type": "BH",
                    "Date Time Start": formatDate(boring.startDate),
                    "Date Time End": formatDate(boring.endDate),
                    "Driller Name": text(boring.driller),
                    "Equipment": text(boring.rig),
                    "Logger": text(boring.logger),
                    "Remarks": text(boring.additionalNotes),
                    "Method": Array.isArray(boring.methods) ? boring.methods.map(text).filter(Boolean).join(", ") : "",
                    "Drilling Contractor": ""
                });
            }

            const sampleReferences = sampleReferencesByBoring.get(boring) || new Map();
            const samples = (Array.isArray(boring.samples) ? boring.samples : [])
                .map((sample, index) => ({ sample, index, top: depth(sample.whole, sample.dec) }))
                .sort((a, b) => compareDepth(a.top, b.top) || a.index - b.index);
            samples.forEach(({ sample, top }) => {
                const lengthIn = number(sample.length);
                const base = intervalBottom(top, lengthIn === null ? null : lengthIn / 12);
                const recoveryIn = number(sample.rec);
                const recoveryFt = recoveryIn === null ? null : recoveryIn / 12;
                const sampleType = text(sample.type).toUpperCase();
                const openGroundType = sampleType === "ST" ? "SH" : sampleType;
                const sampleReference = sampleReferences.get(sample) || "";
                const midpoint = top === null || base === null ? null : (top + base) / 2;

                sampleRows.push({
                    "Depth Top": fixed(top, 2),
                    "Depth Base": fixed(base, 2),
                    "Sample Reference": sampleReference,
                    "Type": openGroundType,
                    "Location ID": locationId,
                    "Shift ID": "",
                    "Sample ID": "",
                    "Depth Midpoint": fixed(midpoint, 2),
                    "Sample Record Link": ""
                });

                if (sampleType === "ST") {
                    coringRows.push({
                        "Location ID": locationId,
                        "Shift ID": "",
                        "Depth Top": fixed(top, 2),
                        "Depth Base": fixed(base, 2),
                        "Run Number": "",
                        "Type": "SH",
                        "Recovery Length": fixed(recoveryFt, 2),
                        "TCR": percentage(recoveryFt, lengthIn === null ? null : lengthIn / 12),
                        "SCR Length": "",
                        "SCR": "",
                        "RQD Length": "",
                        "RQD": "",
                        "Diameter": "",
                        "Duration": "",
                        "Remarks": text(sample.remarks),
                        "Pressure": "",
                        "Depth Midpoint": fixed(midpoint, 2),
                        "Pressure Min": "",
                        "Pressure Max": ""
                    });
                }

                const blows = [sample.b1, sample.b2, sample.b3].map(text);
                if (sampleType === "SS" && blows.some(Boolean)) {
                    const nValue = computeN(sample.b2, sample.b3, sample.b1);
                    const numericN = typeof nValue === "number" ? nValue :
                        (text(nValue) && Number.isFinite(Number(nValue)) ? Number(nValue) : null);
                    sptRows.push({
                        "Location ID": locationId,
                        "Shift ID": "",
                        "Depth Top": fixed(top, 2),
                        "Depth Base": fixed(base, 2),
                        "Test Number": sampleReference,
                        "Test Type": "SS",
                        "Recovery Length": fixed(recoveryFt, 2),
                        "Percent Recovery": percentage(recoveryIn, lengthIn),
                        "Blows Seating 1": blows[0],
                        "Blows Main 1": blows[1],
                        "Blows Main 2": blows[2],
                        "Blows Main 3": "",
                        "N Value": numericN === null ? "" : fixed(numericN, 2),
                        "N-Value Reported": text(nValue),
                        "N Value Manual": "",
                        "BlowCounts": blows.filter(Boolean).join("-"),
                        "Self Weight Penetration": "",
                        "Hammer Serial Number": "",
                        "N60": "",
                        "SPT Resistance": "",
                        "Remarks": text(sample.remarks),
                        "Depth Midpoint": fixed(midpoint, 2)
                    });
                }
            });

            const rockRuns = (Array.isArray(boring.rockSamples) ? boring.rockSamples : [])
                .map((run, index) => {
                    const top = depth(run.whole, run.dec);
                    const runLength = number(run.runLength);
                    const base = intervalBottom(top, runLength);
                    return { run, index, top, base, runLength };
                })
                .sort((a, b) => compareDepth(a.top, b.top) || a.index - b.index);
            rockRuns.forEach(({ run, top, base, runLength }, index) => {
                const recoveryFt = number(run.recovery);
                const rqdFt = number(run.rqd);
                const midpoint = top === null || base === null ? null : (top + base) / 2;
                coringRows.push({
                    "Location ID": locationId,
                    "Shift ID": "",
                    "Depth Top": fixed(top, 2),
                    "Depth Base": fixed(base, 2),
                    "Run Number": index + 1,
                    "Type": "RC",
                    "Recovery Length": fixed(recoveryFt, 2),
                    "TCR": percentage(recoveryFt, runLength),
                    "SCR Length": "",
                    "SCR": "",
                    "RQD Length": fixed(rqdFt, 2),
                    "RQD": percentage(rqdFt, runLength),
                    "Diameter": "",
                    "Duration": "",
                    "Remarks": rockRunDetails(run).join(" | "),
                    "Pressure": "",
                    "Depth Midpoint": fixed(midpoint, 2),
                    "Pressure Min": "",
                    "Pressure Max": ""
                });
            });

            (Array.isArray(boring.gw) ? boring.gw : []).forEach((observation) => {
                if (!observation) return;
                const rawType = normalizeGroundwaterObservationType(observation.time);
                const type = text(rawType);
                const key = type.toLowerCase();
                const rawDepth = number(observation.depth);
                const custom = text(observation.customTime);
                if (!rawDepth && (!type || key === "n/a") && !custom) return;

                const isNotEncountered = key === "n/e";
                const isCaveIn = key === "cave in";
                waterRows.push({
                    "Casing Depth": "",
                    "Reading Event": isNotEncountered ? "At time of drilling" :
                        (key === "other" ? "Other" : dateAndTimeForEvent(type)),
                    "Date and Time": "",
                    "Location ID": locationId,
                    "Shift ID": "",
                    "Hours After": "",
                    "Depth": isNotEncountered || isCaveIn ? "" : fixed(rawDepth, 2),
                    "Notes": isNotEncountered ? "Not Encountered" : (key === "other" ? custom : ""),
                    "Cave in Depth": isCaveIn ? fixed(rawDepth, 2) : ""
                });
            });

            const layerResult = buildLithologyLayers(boring, (sample) =>
                computeConsistencyDensity(computeN(sample.b2, sample.b3, sample.b1), sample.uscs)
            );
            (layerResult.layers || []).forEach((layer) => {
                const layerType = text(layer.LayerType);
                const uscs = text(layer.USCS).split(";")[0].trim();
                const origin = text(layer.Origin).split(";")[0].trim();
                const surfaceType = layerType === "Surface" ? text(layer.Description).split(" - ")[0] : "";
                const top = fixed(layer.TopDepthFt, 2);
                const base = fixed(layer.BottomDepthFt, 2);
                const detailNotes = [];
                if (layerType === "Soil") {
                    const references = new Set(text(layer.SampleReferences).split(",").map((reference) => reference.trim()).filter(Boolean));
                    (Array.isArray(boring.samples) ? boring.samples : []).forEach((sample) => {
                        if (!references.has(sampleReferences.get(sample))) return;
                        if (text(sample.mottling)) detailNotes.push(`Mottling: ${text(sample.mottling)}`);
                        if (text(sample.pocketPen)) detailNotes.push(`Pocket penetrometer: ${text(sample.pocketPen)} tsf`);
                        listValues(sample.descriptors).forEach((value) => detailNotes.push(`Descriptor: ${value}`));
                        if (text(sample.remarks)) detailNotes.push(`Remarks: ${text(sample.remarks)}`);
                    });
                } else if (layerType === "Rock") {
                    rockRuns.forEach(({ run, top: runTop, base: runBase }) => {
                        if (runTop === null || runBase === null ||
                            runTop >= number(layer.BottomDepthFt) || runBase <= number(layer.TopDepthFt)) return;
                        detailNotes.push(...rockRunDetails(run));
                    });
                }
                const fullDescription = unique([text(layer.Description), ...detailNotes]).join(" | ");
                const soilDescriptionParts = [];
                if (uscs) soilDescriptionParts.push(`(${uscs})`);
                if (origin) soilDescriptionParts.push(`[${titleCase(origin)}]`);
                const geologyDescription = layerType === "Surface"
                    ? text(layer.Description)
                    : layerType === "Rock"
                        ? fullDescription
                        : soilDescriptionParts.join("; ");
                const legendCode = layerType === "Surface"
                    ? surfaceType
                    : origin.toUpperCase() === "FILL" ? "Fill" : (uscs || text(layer.RockType));

                geologyRows.push({
                    "Location ID": locationId,
                    "Shift ID": "",
                    "Depth Top": top,
                    "Depth Base": base,
                    "Description": geologyDescription || text(layer.Description),
                    "Legend Code": legendCode,
                    "Geology Code": "",
                    "USCS": layerType === "Soil" ? uscs : "",
                    "Geology Code 2": "",
                    "Boundary": ""
                });
                stratumRows.push({
                    "Location ID": locationId,
                    "Shift ID": "",
                    "Depth Top": top,
                    "Depth Base": base,
                    "Description": fullDescription
                });

                if (layerType !== "Surface" && layerType !== "Soil") return;
                const consistencies = splitValues(layer.Consistency);
                const colors = unique(splitValues(layer.Color));
                const shades = colors.filter((color) => ["LIGHT", "DARK"].includes(color.toUpperCase()));
                const colorNames = colors.filter((color) => !["LIGHT", "DARK"].includes(color.toUpperCase()));
                const gradations = splitValues(layer.Gradation);
                const moistures = splitValues(layer.Moisture);
                const majorModifiers = splitValues(layer.MajorModifier);
                const minorModifiers = splitValues(layer.MinorModifier);
                const values = {
                    "Location ID": locationId,
                    "Shift ID": "",
                    "Depth Top": top,
                    "Depth Base": base,
                    "Surface Layer": surfaceType,
                    "Depositional Environment": titleCase(origin),
                    "Primary Consistency": titleCase(consistencies[0] || ""),
                    "Secondary Consistency": titleCase(consistencies[1] || ""),
                    "Color Shade1": titleCase(shades[0] || ""),
                    "Primary Color1": titleCase(colorNames[0] || ""),
                    "Color Shade2": titleCase(shades[1] || ""),
                    "Primary Color2": titleCase(colorNames[1] || ""),
                    "Primary Major Constituent": majorModifiers[0] || "",
                    "Secondary Major Constituent": majorModifiers[1] || "",
                    "USCS": uscs,
                    "USCS Group Name": USCS_GROUP_NAMES[uscs.toUpperCase()] || "",
                    "Minor Constituent1": minorModifiers[0] || "",
                    "Minor Constituent2": minorModifiers[1] || "",
                    "Additional Description": fullDescription,
                    "Gradation": gradations[0] || "",
                    "Primary Moisture": titleCase(moistures[0] || ""),
                    "Secondary Moisture": titleCase(moistures[1] || "")
                };
                soilGeologyRows.push(values);
            });
            (layerResult.warnings || []).forEach((warning) => {
                addWarning(`${locationId || "Boring"}: ${warning.Note || "Lithology input needs review."}`);
            });
        });

        const datasets = {
            "Coring Information.csv": coringRows,
            "Depth Related Exploratory Hole Information.csv": holeRows,
            "Field Geological Descriptions.csv": geologyRows,
            "Field Geological Descriptions Soil.csv": soilGeologyRows,
            "Liquid and Plastic Limit Tests.csv": [],
            "Location Details.csv": locationRows,
            "Moisture Content Tests.csv": [],
            "Particle Size Distribution Analysis - General.csv": [],
            "Sample Information.csv": sampleRows,
            "Standard Penetration Test Results.csv": sptRows,
            "Static Cone Penetration General.csv": [],
            "Stratum Detail Descriptions.csv": stratumRows,
            "Triaxial Tests - Total Stress - General.csv": [],
            "Water Level.csv": waterRows
        };
        const files = Object.keys(CSV_HEADERS).map((name) => {
            const rows = datasets[name] || [];
            return {
                name,
                content: serializeCsv(CSV_HEADERS[name], rows),
                rowCount: rows.length
            };
        });
        files.push({
            name: "UnitMappings.csv",
            content: readUnitMappingsBytes(),
            rowCount: 115
        });
        files.sort((a, b) => a.name.localeCompare(b.name));
        return { files, warnings };
    };

    const CRC_TABLE = (() => {
        const table = new Uint32Array(256);
        for (let index = 0; index < 256; index += 1) {
            let value = index;
            for (let bit = 0; bit < 8; bit += 1) {
                value = value & 1 ? 0xEDB88320 ^ (value >>> 1) : value >>> 1;
            }
            table[index] = value >>> 0;
        }
        return table;
    })();

    const crc32 = (bytes) => {
        let crc = 0xFFFFFFFF;
        for (let index = 0; index < bytes.length; index += 1) {
            crc = CRC_TABLE[(crc ^ bytes[index]) & 0xFF] ^ (crc >>> 8);
        }
        return (crc ^ 0xFFFFFFFF) >>> 0;
    };

    const zipFiles = (files, now) => {
        const encoder = new TextEncoder();
        const date = now instanceof Date ? now : new Date();
        const dosTime = (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2);
        const dosDate = ((Math.max(date.getFullYear(), 1980) - 1980) << 9) |
            ((date.getMonth() + 1) << 5) | date.getDate();
        const localParts = [];
        const centralParts = [];
        let localOffset = 0;

        (files || []).forEach((file) => {
            const nameBytes = encoder.encode(file.name);
            const data = file.content instanceof Uint8Array ? file.content : encoder.encode(String(file.content || ""));
            const checksum = crc32(data);
            const localHeader = new Uint8Array(30 + nameBytes.length);
            const localView = new DataView(localHeader.buffer);
            localView.setUint32(0, 0x04034B50, true);
            localView.setUint16(4, 20, true);
            localView.setUint16(6, 0x0800, true);
            localView.setUint16(8, 0, true);
            localView.setUint16(10, dosTime, true);
            localView.setUint16(12, dosDate, true);
            localView.setUint32(14, checksum, true);
            localView.setUint32(18, data.length, true);
            localView.setUint32(22, data.length, true);
            localView.setUint16(26, nameBytes.length, true);
            localView.setUint16(28, 0, true);
            localHeader.set(nameBytes, 30);
            localParts.push(localHeader, data);

            const centralHeader = new Uint8Array(46 + nameBytes.length);
            const centralView = new DataView(centralHeader.buffer);
            centralView.setUint32(0, 0x02014B50, true);
            centralView.setUint16(4, 20, true);
            centralView.setUint16(6, 20, true);
            centralView.setUint16(8, 0x0800, true);
            centralView.setUint16(10, 0, true);
            centralView.setUint16(12, dosTime, true);
            centralView.setUint16(14, dosDate, true);
            centralView.setUint32(16, checksum, true);
            centralView.setUint32(20, data.length, true);
            centralView.setUint32(24, data.length, true);
            centralView.setUint16(28, nameBytes.length, true);
            centralView.setUint16(30, 0, true);
            centralView.setUint16(32, 0, true);
            centralView.setUint16(34, 0, true);
            centralView.setUint16(36, 0, true);
            centralView.setUint32(38, 0, true);
            centralView.setUint32(42, localOffset, true);
            centralHeader.set(nameBytes, 46);
            centralParts.push(centralHeader);

            localOffset += localHeader.length + data.length;
        });

        const centralSize = centralParts.reduce((total, part) => total + part.length, 0);
        const endRecord = new Uint8Array(22);
        const endView = new DataView(endRecord.buffer);
        endView.setUint32(0, 0x06054B50, true);
        endView.setUint16(4, 0, true);
        endView.setUint16(6, 0, true);
        endView.setUint16(8, (files || []).length, true);
        endView.setUint16(10, (files || []).length, true);
        endView.setUint32(12, centralSize, true);
        endView.setUint32(16, localOffset, true);
        endView.setUint16(20, 0, true);

        const totalSize = localOffset + centralSize + endRecord.length;
        const result = new Uint8Array(totalSize);
        let offset = 0;
        [...localParts, ...centralParts, endRecord].forEach((part) => {
            result.set(part, offset);
            offset += part.length;
        });
        return result;
    };

    const api = { buildOpenGroundCsvFiles, zipFiles, CSV_HEADERS };
    if (typeof module !== "undefined" && module.exports) {
        module.exports = api;
    } else {
        root.OpenGroundExport = api;
    }
}(typeof globalThis !== "undefined" ? globalThis : this));
