import { expect, test } from "./_test"
import { ToggleGroupModel } from "./models/toggle-group.model"

let I: ToggleGroupModel

test.describe("toggle-group", () => {
  test.beforeEach(async ({ page }) => {
    I = new ToggleGroupModel(page)
    await page.goto("/toggle-group/basic")
    await page.waitForLoadState("networkidle")
    await expect(I.root).toBeVisible()
    await expect(I.getItem("bold")).toHaveAttribute("aria-pressed", "false")
  })

  test("should have no accessibility violation", async () => {
    await I.checkAccessibility()
  })

  test("should expose toggle button semantics", async ({ page }) => {
    await I.controls.bool("multiple", false)
    await I.clickItem("bold")

    await I.seeItemIsPressed(["bold"])

    await expect(I.root).toHaveAttribute("role", "group")
    await expect(I.root).not.toHaveAttribute("role", "radiogroup")
    await expect(page.getByRole("radio")).toHaveCount(0)
  })

  test("[single] should select on click", async () => {
    await I.clickItem("bold")
    await I.seeItemIsPressed(["bold"])

    await I.clickItem("italic")
    await I.seeItemIsPressed(["italic"])
    await I.seeItemIsNotPressed(["bold"])
  })

  test("[single] should select and deselect", async () => {
    await I.clickItem("bold")
    await I.seeItemIsPressed(["bold"])

    await I.clickItem("bold")
    await I.seeItemIsNotPressed(["bold"])
  })

  test("[multiple] should select multiple", async () => {
    await I.controls.bool("multiple", true)

    await I.clickItem("bold")
    await I.clickItem("italic")

    await I.seeItemIsPressed(["bold", "italic"])
  })

  test("[single] should keep the last item pressed when not deselectable", async () => {
    await I.controls.bool("deselectable", false)

    await I.clickItem("bold")
    await I.clickItem("bold")
    await I.seeItemIsPressed(["bold"])
  })

  test("[multiple] should keep the last item pressed when not deselectable", async () => {
    await I.controls.bool("multiple", true)
    await I.controls.bool("deselectable", false)

    await I.clickItem("bold")
    await I.clickItem("bold")
    await I.seeItemIsPressed(["bold"])

    await I.clickItem("italic")
    await I.clickItem("bold")
    await I.seeItemIsNotPressed(["bold"])
    await I.seeItemIsPressed(["italic"])
  })

  test("[disabled] a disabled group is skipped by Tab", async () => {
    await I.controls.bool("disabled", true)

    await I.clickOutsideButton()
    await I.pressKey("Tab")
    await I.seeRootIsNotFocused()
    await I.seeItemIsNotFocused("bold")
  })

  test("[pointer] clicking the gap between items leaves focus where it was", async () => {
    await I.clickItem("bold")
    await I.seeItemIsFocused("bold")

    await I.clickGapBetween("bold", "italic")
    await I.seeRootIsNotFocused()
    await I.seeItemIsFocused("bold")
  })

  test("[overflow] moving focus scrolls the item into view", async () => {
    await I.makeGroupOverflow()
    await I.clickOutsideButton()
    await I.pressKey("Tab")

    await I.pressKey("End")
    await I.seeItemIsFocused("underline")
    await I.seeItemIsScrolledIntoView("underline")

    await I.pressKey("Home")
    await I.seeItemIsFocused("bold")
    await I.seeItemIsScrolledIntoView("bold")
  })

  test("[keyboard] when no toggle is selected, focus first toggle", async () => {
    // focus on outside button
    await I.clickOutsideButton()
    await I.pressKey("Tab")

    await I.seeItemIsFocused("bold")

    // shift tab back to outside button
    await I.pressKey("Shift+Tab")
    await I.seeItemIsNotFocused("bold")
    await I.seeOutsideButtonIsFocused()
  })

  test("[keyboard] when a toggle is pressed, focus it first", async () => {
    await I.pressItemWithoutFocus("italic")
    await I.seeItemIsPressed(["italic"])

    await I.clickOutsideButton()
    await I.pressKey("Tab")
    await I.seeItemIsFocused("italic")
  })

  test("[keyboard] without roving focus, the root is not a tab stop", async () => {
    await I.controls.bool("rovingFocus", false)
    await I.seeRootIsNotTabbable()

    await I.clickOutsideButton()
    await I.pressKey("Tab")
    await I.seeItemIsFocused("bold")

    await I.pressKey("Tab")
    await I.seeItemIsFocused("italic")
  })

  test("[keyboard] in and out tab press", async () => {
    // focus on outside button
    await I.clickOutsideButton()
    await I.pressKey("Tab")
    await I.seeItemIsFocused("bold")

    // shift tab back to outside button
    await I.pressKey("Shift+Tab")
    await I.seeItemIsNotFocused("bold")
    await I.seeOutsideButtonIsFocused()

    // tab back to toggle
    await I.pressKey("Tab")
    await I.seeItemIsFocused("bold")

    // go right once
    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("italic")

    // shift tab back to outside button
    await I.pressKey("Shift+Tab")
    await I.seeItemIsNotFocused("italic")
    await I.seeOutsideButtonIsFocused()

    // tab back to toggle
    await I.pressKey("Tab")
    await I.seeItemIsFocused("italic")
  })

  test("[keyboard] focus loop", async () => {
    // focus on outside button
    await I.clickOutsideButton()
    await I.pressKey("Tab")
    await I.seeItemIsFocused("bold")

    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("italic")

    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("underline")

    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("bold")
  })

  test("[keyboard] rtl flips horizontal arrow keys", async () => {
    await I.controls.select("dir", "rtl")

    await I.clickOutsideButton()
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
    I = new ToggleGroupModel(page)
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

    await I.seeItemIsNotFocused("underline")
    await I.seeItemIsNotFocused("bold")
  })
})
