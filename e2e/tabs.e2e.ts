import type { Page } from "@playwright/test"
import { expect, test } from "./_test"
import { hideElement } from "./_utils"
import { TabsModel } from "./models/tabs.model"

// The keyboard selects on the next frame
const waitForKeyboardSelection = (page: Page) =>
  page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))

let I: TabsModel

test.describe("tabs", () => {
  test.beforeEach(async ({ page }) => {
    I = new TabsModel(page)
    await I.goto()
  })

  test("should have no accessibility violation", async () => {
    await I.checkAccessibility()
  })

  test("on home key, select first tab", async () => {
    await I.clickTab("agnes")
    await I.pressKey("Home")

    await I.seeTabIsFocused("nils")
    await I.seeTabContent("nils")
  })

  test("on end key, select last tab", async () => {
    await I.clickTab("agnes")
    await I.pressKey("End")

    await I.seeTabIsFocused("joke")
    await I.seeTabContent("joke")
  })

  test("click tab, select tab", async () => {
    await I.clickTab("agnes")
    await I.seeTabContent("agnes")
  })

  test("should deselect", async () => {
    await I.controls.bool("deselectable", true)

    await I.clickTab("agnes")
    await I.seeTabContent("agnes")

    await I.clickTab("agnes")
    await I.dontSeeTabContent("agnes")

    await I.clickTab("agnes")
    await I.seeTabContent("agnes")
  })

  test("[deselectable] Home on the selected first tab keeps it selected", async ({ page }) => {
    await I.controls.bool("deselectable", true)

    await I.clickTab("agnes")
    await I.clickTab("nils")
    await I.pressKey("Home")
    await waitForKeyboardSelection(page)
    await I.seeTabContent("nils")
  })

  test("[deselectable] End on the selected last tab keeps it selected", async ({ page }) => {
    await I.controls.bool("deselectable", true)

    await I.clickTab("joke")
    await I.pressKey("End")
    await waitForKeyboardSelection(page)
    await I.seeTabContent("joke")
  })

  test("automatic: should select the correct tab on click", async () => {
    await I.clickTab("nils")
    await I.seeTabContent("nils")

    await I.clickTab("agnes")
    await I.seeTabContent("agnes")

    await I.clickTab("joke")
    await I.seeTabContent("joke")
  })

  test("automatic: on arrow right, select + focus next tab", async () => {
    await I.clickTab("nils")
    await I.pressKey("ArrowRight")

    await I.seeTabIsFocused("agnes")
    await I.seeTabContent("agnes")
  })

  test("on arrow right, skip a tab the page hides", async ({ page }) => {
    await I.clickTab("nils")
    await hideElement(page.getByRole("tab", { name: "Agnes Obel" }))
    await I.pressKey("ArrowRight")

    await I.seeTabIsFocused("joke")
    await I.seeTabContent("joke")
  })

  // @flaky
  test.skip("automatic: on arrow right, loop focus + selection", async () => {
    await I.clickTab("nils")
    await I.pressKey("ArrowRight", 3)

    await I.seeTabIsFocused("nils")
    await I.seeTabContent("nils")
  })

  test("automatic: on arrow left, select + focus the previous tab", async () => {
    await I.clickTab("joke")
    await I.pressKey("ArrowLeft")

    await I.seeTabIsFocused("agnes")
    await I.seeTabContent("agnes")
  })

  test("manual: on arrow right, focus but not select tab", async () => {
    await I.controls.select("activationMode", "manual")

    await I.clickTab("nils")
    await I.pressKey("ArrowRight")

    await I.seeTabIsFocused("agnes")
    await I.dontSeeTabContent("agnes")
  })

  test("manual: on home key, focus but not select tab", async () => {
    await I.controls.select("activationMode", "manual")

    await I.clickTab("agnes")
    await I.pressKey("Home")

    await I.seeTabIsFocused("nils")
    await I.dontSeeTabContent("nils")
  })

  test("manual: on navigate, select on enter", async () => {
    await I.controls.select("activationMode", "manual")

    await I.clickTab("nils")
    await I.seeTabContent("nils")
    await I.pressKey("ArrowRight")

    await I.seeTabIsFocused("agnes")
    await I.pressKey("Enter")
    await I.seeTabContent("agnes")
  })

  test("loopFocus=false", async () => {
    await I.controls.bool("loopFocus", false)

    await I.clickTab("joke")
    await I.pressKey("ArrowRight")

    await I.seeTabIsFocused("joke")
  })

  test("indicator position updates when inactive tab changes size", async () => {
    await I.clickTab("agnes")
    await I.seeTabContent("agnes")

    const agnesTabBefore = await I.getTabRect("agnes")
    const indicatorBefore = await I.getIndicatorRect()

    await I.modifyTabLabel("nils", "Nils Frahm - Very Long Text That Changes Size")

    await I.waitForIndicatorToUpdate("agnes")
    await I.seeIndicatorMovedWithTab("agnes", agnesTabBefore, indicatorBefore)
  })
})

test.describe("tabs [focus frame]", () => {
  test.beforeEach(async ({ page }) => {
    I = new TabsModel(page)
    await page.clock.install()
    await I.goto()
    const now = await page.evaluate(() => Date.now())
    await page.clock.pauseAt(now + 60_000)
  })

  test("Tab right after an arrow key should keep focus out of the tab list", async ({ page }) => {
    await I.focusTab("nils")
    await I.seeTabIsFocused("nils")

    await I.pressKey("ArrowRight")
    await I.pressKey("Tab")
    await page.clock.runFor(32)

    await expect(page.locator("[data-scope=tabs][data-part=trigger]:focus")).toHaveCount(0)
  })
})
