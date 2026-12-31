import { ComboboxModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ComboboxModel

test.describe("combobox / open on click", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/basic")
  })

  test("clicking the input opens the list", async ({ controls }) => {
    await controls.bool("openOnClick", true)
    await I.clickInput()
    await I.seeContent()
  })

  test("[openOnClick=false] clicking the input only focuses it", async () => {
    await I.clickInput()
    await I.seeInputIsFocused()
    await I.dontSeeContent()
  })

  test("clicking the input again keeps the list open", async ({ controls }) => {
    await controls.bool("openOnClick")
    await I.clickInput()
    await I.seeContent()

    await I.clickInput()
    await I.seeContent()
  })

  test("clicking the input after a choice highlights it among every item", async ({ controls }) => {
    await controls.bool("openOnClick")
    await I.clickInput()
    await I.type("mal")
    await I.clickItem("Malta")
    await I.dontSeeContent()

    await I.clickInput()
    await I.seeItemIsHighlighted("Malta")
    await I.seeItem("Zambia")
  })

  test("focusing the input with the keyboard doesn't open the list", async ({ controls }) => {
    await controls.bool("openOnClick")
    await I.focusInput()
    await I.seeInputIsFocused()
    await I.dontSeeContent()
  })
})
