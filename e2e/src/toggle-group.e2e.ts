import { ToggleGroupModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../_test"
import { hideElement } from "../_utils"

const groupRoot = (page: Page) => page.locator("[data-toggle-group-root]")
const itemButton = (page: Page, name: string) => page.getByRole("button", { name, exact: true })
const outsideButton = (page: Page) => page.getByRole("button", { name: "Outside" })

async function clickOutsideButton(page: Page) {
  await outsideButton(page).click()
  await outsideButton(page).focus()
}

/** Presses an item without moving focus to it, like setting the value from outside */
const pressItemWithoutFocus = (page: Page, name: string) => itemButton(page, name).dispatchEvent("click")

/** Clicks the gap between two items, which belongs to the root */
async function clickGapBetween(page: Page, a: string, b: string) {
  const first = await itemButton(page, a).boundingBox()
  const second = await itemButton(page, b).boundingBox()
  if (!first || !second) throw new Error("items are not rendered")
  await page.mouse.click((first.x + first.width + second.x) / 2, first.y + first.height / 2)
}

/** Squeezes the group so its items overflow and it scrolls horizontally */
async function makeGroupOverflow(page: Page) {
  await groupRoot(page).evaluate((el) => {
    el.style.width = "48px"
    el.style.overflowX = "auto"
  })
}

let I: ToggleGroupModel

test.describe("toggle-group", () => {
  test.beforeEach(async ({ page }) => {
    I = new ToggleGroupModel({ page })
    await page.goto("/toggle-group/basic")
    await page.waitForLoadState("networkidle")
    await expect(groupRoot(page)).toBeVisible()
    await I.dontSeeItemIsPressed("bold")
  })

  test("should have no accessibility violation", async () => {
    await I.checkAccessibility()
  })

  test("should expose toggle button semantics", async ({ page, controls }) => {
    await controls.bool("multiple", false)
    await I.clickItem("bold")

    await I.seeItemIsPressed("bold")

    await expect(groupRoot(page)).toHaveAttribute("role", "group")
    await expect(groupRoot(page)).not.toHaveAttribute("role", "radiogroup")
    await expect(page.getByRole("radio")).toHaveCount(0)
  })

  test("[single] should select on click", async () => {
    await I.clickItem("bold")
    await I.seeItemIsPressed("bold")

    await I.clickItem("italic")
    await I.seeItemIsPressed("italic")
    await I.dontSeeItemIsPressed("bold")
  })

  test("[single] should select and deselect", async () => {
    await I.clickItem("bold")
    await I.seeItemIsPressed("bold")

    await I.clickItem("bold")
    await I.dontSeeItemIsPressed("bold")
  })

  test("[multiple] should select multiple", async ({ controls }) => {
    await controls.bool("multiple", true)

    await I.clickItem("bold")
    await I.clickItem("italic")

    await I.seeItemIsPressed("bold")
    await I.seeItemIsPressed("italic")
  })

  test("[single] should keep the last item pressed when not deselectable", async ({ controls }) => {
    await controls.bool("deselectable", false)

    await I.clickItem("bold")
    await I.clickItem("bold")
    await I.seeItemIsPressed("bold")
  })

  test("[multiple] should keep the last item pressed when not deselectable", async ({ controls }) => {
    await controls.bool("multiple", true)
    await controls.bool("deselectable", false)

    await I.clickItem("bold")
    await I.clickItem("bold")
    await I.seeItemIsPressed("bold")

    await I.clickItem("italic")
    await I.clickItem("bold")
    await I.dontSeeItemIsPressed("bold")
    await I.seeItemIsPressed("italic")
  })

  test("[disabled] a disabled group is skipped by Tab", async ({ page, controls }) => {
    await controls.bool("disabled", true)

    await clickOutsideButton(page)
    await I.pressKey("Tab")
    await I.dontSeeRootIsFocused()
    await I.dontSeeItemIsFocused("bold")
  })

  test("[pointer] clicking the gap between items leaves focus where it was", async ({ page }) => {
    await I.clickItem("bold")
    await I.seeItemIsFocused("bold")

    await clickGapBetween(page, "bold", "italic")
    await I.dontSeeRootIsFocused()
    await I.seeItemIsFocused("bold")
  })

  test("[overflow] moving focus scrolls the item into view", async ({ page }) => {
    await makeGroupOverflow(page)
    await clickOutsideButton(page)
    await I.pressKey("Tab")
    await I.seeItemIsFocused("bold")

    await I.pressKey("End")
    await I.seeItemIsFocused("underline")
    await I.seeItemIsInView("underline")

    await I.pressKey("Home")
    await I.seeItemIsFocused("bold")
    await I.seeItemIsInView("bold")
  })

  test("[keyboard] when no toggle is selected, focus first toggle", async ({ page }) => {
    // focus on outside button
    await clickOutsideButton(page)
    await I.pressKey("Tab")

    await I.seeItemIsFocused("bold")

    // shift tab back to outside button
    await I.pressKey("Shift+Tab")
    await I.dontSeeItemIsFocused("bold")
    await expect(outsideButton(page)).toBeFocused()
  })

  test("[keyboard] when a toggle is pressed, focus it first", async ({ page }) => {
    await pressItemWithoutFocus(page, "italic")
    await I.seeItemIsPressed("italic")

    await clickOutsideButton(page)
    await I.pressKey("Tab")
    await I.seeItemIsFocused("italic")
  })

  test("[keyboard] without roving focus, the root is not a tab stop", async ({ page, controls }) => {
    await controls.bool("rovingFocus", false)
    await I.dontSeeRootIsTabbable()

    await clickOutsideButton(page)
    await I.pressKey("Tab")
    await I.seeItemIsFocused("bold")

    await I.pressKey("Tab")
    await I.seeItemIsFocused("italic")
  })

  test("[keyboard] in and out tab press", async ({ page }) => {
    // focus on outside button
    await clickOutsideButton(page)
    await I.pressKey("Tab")
    await I.seeItemIsFocused("bold")

    // shift tab back to outside button
    await I.pressKey("Shift+Tab")
    await I.dontSeeItemIsFocused("bold")
    await expect(outsideButton(page)).toBeFocused()

    // tab back to toggle
    await I.pressKey("Tab")
    await I.seeItemIsFocused("bold")

    // go right once
    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("italic")

    // shift tab back to outside button
    await I.pressKey("Shift+Tab")
    await I.dontSeeItemIsFocused("italic")
    await expect(outsideButton(page)).toBeFocused()

    // tab back to toggle
    await I.pressKey("Tab")
    await I.seeItemIsFocused("italic")
  })

  test("[keyboard] focus loop", async ({ page }) => {
    // focus on outside button
    await clickOutsideButton(page)
    await I.pressKey("Tab")
    await I.seeItemIsFocused("bold")

    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("italic")

    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("underline")

    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("bold")
  })

  test("[keyboard] arrow keys skip an item the page hides", async ({ page }) => {
    await hideElement(page.getByRole("button", { name: "italic" }))
    await clickOutsideButton(page)
    await I.pressKey("Tab")
    await I.seeItemIsFocused("bold")

    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("underline")
  })

  test("[keyboard] rtl flips horizontal arrow keys", async ({ page, controls }) => {
    await controls.select("dir", "rtl")

    await clickOutsideButton(page)
    await I.pressKey("Tab")
    await I.seeItemIsFocused("bold")

    await I.pressKey("ArrowLeft")
    await I.seeItemIsFocused("italic")

    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("bold")
  })
})

test.describe("toggle-group [focus frame]", () => {
  test.beforeEach(async ({ page }) => {
    I = new ToggleGroupModel({ page })
    await page.clock.install()
    await page.goto("/toggle-group/basic")
    const now = await page.evaluate(() => Date.now())
    await page.clock.pauseAt(now + 60_000)
  })

  test("Tab right after End should keep focus out of the group", async ({ page }) => {
    await I.focusItem("bold")
    await I.seeItemIsFocused("bold")

    await I.pressKey("End")
    await I.pressKey("Tab")
    await page.clock.runFor(32)

    await I.dontSeeItemIsFocused("underline")
    await I.dontSeeItemIsFocused("bold")
  })
})
