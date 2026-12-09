const { expect, test } = require("@playwright/test");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const appUrl = pathToFileURL(path.resolve(__dirname, "..", "index.html")).href;
const levels = [
    { choice: "1", fontSize: "18px", minHeight: "56px", iconSize: "24px", chipPadding: "12px" },
    { choice: "2", fontSize: "20px", minHeight: "64px", iconSize: "28px", chipPadding: "14px" },
    { choice: "3", fontSize: "22px", minHeight: "72px", iconSize: "32px", chipPadding: "16px" },
    { choice: "4", fontSize: "24px", minHeight: "80px", iconSize: "36px", chipPadding: "18px" },
    { choice: "5", fontSize: "26px", minHeight: "88px", iconSize: "40px", chipPadding: "20px" }
];

async function openGlovesModeSettings(page) {
    await page.locator("#toolsMenuButton").click();
    await page.locator("#glovesModeToggle").click();
    await expect(page.locator("#glovesModeSettingsModal")).toBeVisible();
}

async function applyGlovesModeChoice(page, choice) {
    await page.locator(`#glovesModeSettingsModal [data-gloves-choice="${choice}"]`).click();
    await page.locator('#glovesModeSettingsModal button[onclick="applyGlovesModeSettings()"]').click();
}

test.beforeEach(async ({ page }) => {
    await page.goto(appUrl, { waitUntil: "domcontentloaded" });
    await page.evaluate(() => {
        localStorage.removeItem("strataScribeGlovesMode_v1");
        localStorage.removeItem("strataScribeGlovesModeLevel_v1");
    });
});

test("each Gloves Mode level increases entries, buttons, and dropdown options", async ({ page }) => {
    await openGlovesModeSettings(page);
    await page.evaluate(() => {
        addSoilRow();
        addRockRow();
    });
    const entry = page.locator('input[type="text"]:visible').first();

    for (const level of levels) {
        await page.locator(`#glovesModeSettingsModal [data-gloves-choice="${level.choice}"]`).click();
        await expect(entry).toHaveCSS("font-size", level.fontSize);
        const sizes = await entry.evaluate((element) => ({
            entryHeight: getComputedStyle(element).minHeight,
            buttonHeight: getComputedStyle(document.querySelector("#toolsMenuButton")).minHeight,
            gpsButton: document.querySelector("#getGpsBtn").getBoundingClientRect().toJSON(),
            addBoringButton: document.querySelector('button[aria-label="Add new boring"]').getBoundingClientRect().toJSON(),
            addRockButton: document.querySelector('button[onclick="addRockRow()"]').getBoundingClientRect().toJSON(),
            iconButtonWidths: Array.from(document.querySelectorAll(
                '#getGpsBtn, button[onclick="deleteCurrentBoring()"], button[aria-label="Choose start date"], button[aria-label="Choose end date"]'
            )).map((button) => button.getBoundingClientRect().width),
            gpsIconSize: getComputedStyle(document.querySelector("#getGpsBtn").firstElementChild).width,
            addBoringIconSize: getComputedStyle(document.querySelector('button[aria-label="Add new boring"]').firstElementChild).width,
            startDatePaddingRight: parseFloat(getComputedStyle(document.querySelector("#startDateDisplay")).paddingRight),
            dropdownFontSize: getComputedStyle(document.querySelector("#drillMethodPicker")).fontSize,
            dropdownMinWidth: parseFloat(getComputedStyle(document.querySelector("#drillMethodPicker")).minWidth),
            dropdownOptionFontSize: getComputedStyle(document.querySelector("#drillMethodPicker").options[0]).fontSize,
            decimalFeetWidth: document.querySelector('#soilLogTbody select[aria-label$="decimal feet"]').getBoundingClientRect().width,
            rockDecimalFeetWidth: document.querySelector('#rockLogTbody select[aria-label$="decimal feet"]').getBoundingClientRect().width,
            soilLengthWidth: document.querySelector('#soilLogTbody input[aria-label$="length in inches"]').getBoundingClientRect().width,
            rockFeetWidths: Array.from(document.querySelectorAll('#rockLogTbody input[aria-label$="in feet"]'))
                .map((input) => input.getBoundingClientRect().width)
        }));
        expect(sizes.entryHeight).toBe(level.minHeight);
        expect(sizes.buttonHeight).toBe(level.minHeight);
        expect(sizes.gpsButton.width).toBeGreaterThanOrEqual(parseFloat(level.minHeight));
        expect(sizes.gpsButton.height).toBeGreaterThanOrEqual(parseFloat(level.minHeight));
        expect(sizes.gpsIconSize).toBe(level.iconSize);
        expect(sizes.addBoringButton.width).toBeGreaterThanOrEqual(parseFloat(level.minHeight));
        expect(sizes.addBoringButton.height).toBeGreaterThanOrEqual(parseFloat(level.minHeight));
        expect(sizes.addBoringIconSize).toBe(level.iconSize);
        expect(sizes.addRockButton.height).toBeGreaterThanOrEqual(parseFloat(level.minHeight));
        for (const width of sizes.iconButtonWidths) {
            expect(width).toBeGreaterThanOrEqual(parseFloat(level.minHeight));
        }
        expect(sizes.startDatePaddingRight).toBeGreaterThanOrEqual(sizes.iconButtonWidths[2]);
        expect(sizes.dropdownFontSize).toBe(level.fontSize);
        expect(sizes.dropdownMinWidth).toBe(parseFloat(level.minHeight) + 16);
        expect(sizes.dropdownOptionFontSize).toBe(level.fontSize);
        expect(sizes.decimalFeetWidth).toBeGreaterThanOrEqual(parseFloat(level.minHeight) + 16);
        expect(sizes.rockDecimalFeetWidth).toBeGreaterThanOrEqual(parseFloat(level.minHeight) + 16);
        expect(sizes.soilLengthWidth).toBeGreaterThanOrEqual(parseFloat(level.minHeight) + 16);
        expect(sizes.rockFeetWidths).toHaveLength(3);
        for (const width of sizes.rockFeetWidths) {
            expect(width).toBeGreaterThanOrEqual(parseFloat(level.minHeight) + 32);
        }
    }

    await page.locator('#glovesModeSettingsModal button[onclick="cancelGlovesModeSettings()"]').click();
    await expect(page.locator("html")).not.toHaveClass(/gloves-mode/);
});

test("soil and rock property chips widen at each Gloves Mode level", async ({ page }) => {
    await openGlovesModeSettings(page);
    let previousWidths = null;

    for (const level of levels) {
        await page.locator(`#glovesModeSettingsModal [data-gloves-choice="${level.choice}"]`).click();
        const sizes = await page.evaluate(() => {
            renderChipGroup("chipContainer_uscs", ["CL"], "", "selectSoilUscs");
            renderMultiChipGroup("chipContainer_rockType", ["CL"], [], "selectRockWeathering");

            const soilModal = document.querySelector("#soilPropsModal");
            const rockModal = document.querySelector("#rockPropsModal");
            soilModal.classList.remove("hidden");
            rockModal.classList.remove("hidden");
            const soilChip = document.querySelector("#chipContainer_uscs .gloves-chip");
            const rockChip = document.querySelector("#chipContainer_rockType .gloves-chip");
            const result = {
                soilWidth: soilChip.getBoundingClientRect().width,
                rockWidth: rockChip.getBoundingClientRect().width,
                soilPadding: getComputedStyle(soilChip).paddingLeft,
                rockPadding: getComputedStyle(rockChip).paddingLeft
            };
            soilModal.classList.add("hidden");
            rockModal.classList.add("hidden");
            return result;
        });

        expect(sizes.soilPadding).toBe(level.chipPadding);
        expect(sizes.rockPadding).toBe(level.chipPadding);
        if (previousWidths) {
            expect(sizes.soilWidth).toBeGreaterThan(previousWidths.soilWidth);
            expect(sizes.rockWidth).toBeGreaterThan(previousWidths.rockWidth);
        }
        previousWidths = sizes;
    }

    await page.locator('#glovesModeSettingsModal button[onclick="cancelGlovesModeSettings()"]').click();
});

test("main page and Tools menu scroll at this viewport size", async ({ page }) => {
    await openGlovesModeSettings(page);
    await applyGlovesModeChoice(page, "5");

    const pageScroll = await page.evaluate(() => {
        const scrollingElement = document.scrollingElement;
        window.scrollTo(0, 0);
        return {
            scrollHeight: scrollingElement.scrollHeight,
            clientHeight: scrollingElement.clientHeight
        };
    });
    expect(pageScroll.scrollHeight).toBeGreaterThan(pageScroll.clientHeight);

    await page.mouse.move(20, 800);
    await page.mouse.wheel(0, 400);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
    await page.evaluate(() => window.scrollTo(0, 0));

    await page.locator("#toolsMenuButton").click();
    const menuMetrics = await page.locator("#toolsDropdownMenu").evaluate((menu) => {
        menu.scrollTop = menu.scrollHeight;
        const bounds = menu.getBoundingClientRect();
        const items = Array.from(menu.querySelectorAll("button"));
        const lastItemBounds = items[items.length - 1].getBoundingClientRect();
        return {
            overflowY: getComputedStyle(menu).overflowY,
            clientHeight: menu.clientHeight,
            scrollHeight: menu.scrollHeight,
            left: bounds.left,
            right: bounds.right,
            bottom: bounds.bottom,
            centerX: bounds.left + bounds.width / 2,
            viewportHeight: window.innerHeight,
            viewportWidth: window.innerWidth,
            lastItem: items[items.length - 1].innerText.trim(),
            lastItemVisible: lastItemBounds.top >= bounds.top && lastItemBounds.bottom <= bounds.bottom
        };
    });

    expect(menuMetrics.overflowY).toBe("auto");
    expect(menuMetrics.scrollHeight).toBeGreaterThan(menuMetrics.clientHeight);
    expect(menuMetrics.left).toBeGreaterThanOrEqual(0);
    expect(menuMetrics.right).toBeLessThanOrEqual(menuMetrics.viewportWidth);
    expect(menuMetrics.bottom).toBeLessThanOrEqual(menuMetrics.viewportHeight);
    expect(menuMetrics.lastItem).toBe("Reset All Data");
    expect(menuMetrics.lastItemVisible).toBe(true);

    await page.mouse.move(menuMetrics.centerX, Math.min(menuMetrics.bottom - 10, menuMetrics.viewportHeight - 10));
    await page.mouse.wheel(0, 400);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
});
