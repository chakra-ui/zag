import { ComboboxModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ComboboxModel

test.describe("combobox / combo tags", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ locator: page.locator("main") })
    await page.goto("/combobox/combo-tags")
  })

  test("choosing an item adds a tag, empties the text and leaves the list", async ({ ui }) => {
    await I.focusInput()
    await I.type("mala")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Malawi")

    await I.pressKey("Enter")
    await ui.see("MW")
    await I.seeInputValue("")
  })

  test("Enter adds text that matches nothing as a tag", async ({ ui }) => {
    await I.focusInput()
    await I.type("Atlantis")
    await I.pressKey("Enter")

    await ui.see("Atlantis")
    await I.seeInputValue("")
  })
})
