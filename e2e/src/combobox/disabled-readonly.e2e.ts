import { ComboboxModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ComboboxModel

test.describe("combobox / disabled readonly", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/basic")
  })

  test("[disabled] should not open or take input", async ({ controls }) => {
    await controls.bool("disabled")
    await I.seeInputIsDisabled()

    await I.clickTrigger({ force: true })
    await I.dontSeeContent()
  })

  test("[readOnly] should not open or change the text", async ({ controls }) => {
    await controls.bool("readOnly")
    await I.seeInputIsReadOnly()

    await I.focusInput()
    await I.type("mal")
    await I.seeInputValue("")

    await I.pressKey("ArrowDown")
    await I.dontSeeContent()
  })

  test("[readOnly] an item can't be chosen when the list was already open", async ({ page }) => {
    await I.focusInput()
    await I.type("ca")
    await I.seeContent()

    // A real click would close the list
    await page.getByRole("checkbox", { name: "readOnly" }).dispatchEvent("click")
    await I.seeInputIsReadOnly()

    await I.clickItem("Canada")
    await I.seeInputValue("ca")
    await I.dontSeeItemIsSelected("Canada")
  })

  test("[disabled] the clear button does nothing", async ({ controls, ui }) => {
    await ui.clickButton("Set to Togo")
    await I.seeInputValue("Togo")

    await controls.bool("disabled")
    await I.clickClearTrigger({ force: true })
    await I.seeInputValue("Togo")
  })

  test("[disabled] enabling it again makes it usable", async ({ controls }) => {
    await controls.bool("disabled")
    await I.seeInputIsDisabled()

    await controls.bool("disabled", false)
    await I.dontSeeInputIsDisabled()

    await I.clickTrigger()
    await I.clickItem("Zambia")
    await I.seeInputValue("Zambia")
  })

  test("[readOnly] the trigger and the clear button do nothing", async ({ controls, ui }) => {
    await ui.clickButton("Set to Togo")
    await I.seeInputValue("Togo")
    await controls.bool("readOnly")

    await I.clickTrigger()
    await I.dontSeeContent()

    await I.clickClearTrigger()
    await I.seeInputValue("Togo")
  })
})
