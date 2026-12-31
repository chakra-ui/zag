import { AutocompleteModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"
import { makeOnlyTabStop, part } from "../../_utils"

let I: AutocompleteModel

test.describe("autocomplete / keyboard", () => {
  test.beforeEach(async ({ page }) => {
    I = new AutocompleteModel({ page })
    await page.goto("/autocomplete/basic")
  })

  test("Escape closes and keeps the typed text", async () => {
    await I.focusInput()
    await I.type("ca")

    await I.pressKey("ArrowDown")
    await I.pressKey("Escape")
    await I.dontSeeContent()
    await I.seeInputValue("ca")
  })

  test("Tab closes the list and leaves in one press", async () => {
    await I.clickTrigger()
    await I.seeContent()

    await I.pressKey("Tab")
    await I.dontSeeContent()
    await I.dontSeeInputIsFocused()
  })

  test("typing in the middle keeps the caret in place", async ({ controls, ui }) => {
    await controls.select("mode", "both")

    await I.focusInput()
    await I.type("xyz")

    await I.pressKey("Home")
    await I.pressKey("ArrowRight")
    await I.type("a")
    await I.seeInputValue("xayz")
    await ui.seeCaretAt(2)
  })

  test("arrow keys open the list and move the highlight while focus stays in the input", async () => {
    await I.focusInput()

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Zambia")

    await I.pressKey("ArrowUp")
    await I.seeItemIsHighlighted("Tunisia")
    await I.seeItemIsInView("Tunisia")

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Zambia")
    await I.seeItemIsInView("Zambia")

    await I.pressKey("Escape")
    await I.dontSeeContent()

    await I.pressKey("ArrowUp")
    await I.seeItemIsHighlighted("Tunisia")
    await I.seeInputIsFocused()
  })

  test("page keys move the highlight by a page", async () => {
    await I.focusInput()

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Zambia")

    await I.pressKey("PageDown")
    await I.seeItemIsHighlighted("Angola")
    await I.seeItemIsInView("Angola")

    await I.pressKey("PageUp")
    await I.seeItemIsHighlighted("Zambia")
  })

  test("Alt with the arrow keys opens and closes without a highlight", async () => {
    await I.focusInput()

    await I.pressKey("Alt+ArrowDown")
    await I.seeContent()
    await I.dontSeeHighlightedItem()

    await I.pressKey("Alt+ArrowUp")
    await I.dontSeeContent()
  })

  test("[loopFocus=false] the highlight stops at the first suggestion", async ({ controls }) => {
    await controls.bool("loopFocus", false)

    await I.focusInput()

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Zambia")

    await I.pressKey("ArrowUp")
    await I.seeItemIsHighlighted("Zambia")
  })

  test("Tab closes the list when nothing else on the page takes focus", async ({ page }) => {
    await I.focusInput()
    await I.type("ca")
    await I.seeContent()
    await makeOnlyTabStop(page.locator(part("autocomplete", "input")))

    await I.pressKey("Tab")
    await I.dontSeeContent()
    await I.dontSeeInputIsFocused()
    await I.seeInputValue("ca")
  })

  test("Shift+Tab closes the list when nothing else on the page takes focus", async ({ page }) => {
    await I.focusInput()
    await I.type("ca")
    await I.seeContent()
    await makeOnlyTabStop(page.locator(part("autocomplete", "input")))

    await I.pressKey("Shift+Tab")
    await I.dontSeeContent()
    await I.dontSeeInputIsFocused()
  })
})
