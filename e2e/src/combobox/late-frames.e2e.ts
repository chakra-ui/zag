import { ComboboxModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ComboboxModel

test.describe("combobox / late frames", () => {
  test.beforeEach(async ({ page, ui }) => {
    I = new ComboboxModel({ page })
    await ui.installClock()
    await page.goto("/combobox/basic")
    await ui.pauseClock()
  })

  test("Escape right after ArrowDown should not leave a highlighted item", async ({ ui }) => {
    await I.focusInput()
    await I.seeInputIsFocused()

    await I.pressKey("ArrowDown")
    await I.pressKey("Escape")
    await ui.advanceTime(32)

    await I.dontSeeContent()
    await I.dontSeeHighlightedItem()
  })

  test("arrow keys right after opening move from the first highlight", async () => {
    await I.focusInput()
    await I.pressKey("ArrowDown")
    await I.pressKey("ArrowDown")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Canada")

    await I.pressKey("Enter")
    await I.seeInputValue("Canada")
  })

  test("Enter right after opening selects the first highlight", async () => {
    await I.focusInput()
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.seeInputValue("Zambia")
  })
})
