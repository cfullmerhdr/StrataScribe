# StrataScribe

Current application version: **v1.7.14**.

A Progressive Web App (PWA) for geotechnical field logging of borings, soil samples, rock cores, groundwater observations, GPS locations, and drilling activities.

Built for field use on phones, tablets, and desktops, Strata Scribe supports offline operation, automatic IndexedDB project storage, JSON project backups, structured CSV exports, boring profile visualization, groundwater mapping, and project-level QA/QC summary figures.

### Features

- Soil and rock logging with structured descriptions
- Industry-standard cohesive-soil consistency classification, including Medium Stiff
- GPS capture and boring location mapping
- Groundwater observations and profile visualization
- Surface condition logging
- Recovery and RQD tracking
- Start and end dates displayed in DD MMM YY format with calendar pickers
- Soil and rock row creation timestamps included in JSON backups and Excel exports
- Automatic IndexedDB project storage
- JSON project backup and restore
- Multi-sheet Excel project exports
- Excel exports include the lithology layers, review notes, and Read Me worksheets
- OpenGround export ZIP with all 15 CSV templates, populated from available project data and empty where StrataScribe does not collect the corresponding data
- Multi-boring profile comparison tools
- Project summary figures and drilling statistics
- Installable PWA for Android, iOS, Windows, and macOS
- Consistent, responsive typography sized for comfortable reading on phones, tablets, and desktops
- Compact mobile tables with surface-condition remarks editors and easier-to-scan rock depth headings
- Optional Gloves Mode with five adjustable sizes for entry fields, buttons, property chips, and dropdown options

Designed to reduce paperwork, improve data consistency, and simplify geotechnical field documentation.

### Tests

- `npm test` runs the Node.js unit tests.
- `npm run test:browser` checks Gloves Mode sizing and page/menu scrolling at phone, tablet, and desktop viewports.
- Install dependencies with `npm install`, then install the browser once with `npx playwright install chromium`.

### OpenGround exports

The **Export Excel** workbook retains the project data sheets and adds the lithology review sheets. **OpenGround Export** creates a ZIP containing all 15 supplied CSV templates. StrataScribe maps Shelby samples to `SH` and rock core runs to `RC`; the Status, Northing, and Easting fields stay blank. Unsupported lab and CPT result files contain headers only, and `UnitMappings.csv` is included unchanged.
