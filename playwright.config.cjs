const { defineConfig } = require("@playwright/test");

module.exports = defineConfig({
    testDir: "./tests",
    testMatch: "**/*.browser.spec.cjs",
    projects: [
        {
            name: "phone",
            use: { browserName: "chromium", viewport: { width: 390, height: 844 }, hasTouch: true }
        },
        {
            name: "tablet",
            use: { browserName: "chromium", viewport: { width: 768, height: 1024 }, hasTouch: true }
        },
        {
            name: "desktop",
            use: { browserName: "chromium", viewport: { width: 1440, height: 900 } }
        }
    ]
});
