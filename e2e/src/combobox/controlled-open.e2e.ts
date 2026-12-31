import { ComboboxModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ComboboxModel

test.describe("combobox / controlled open", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/controlled")
  })

  test("the trigger, Escape and a choice open and close the list", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.clickTrigger()
    await I.dontSeeContent()

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Zambia")
    await I.pressKey("Escape")
    await I.dontSeeContent()

    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.dontSeeContent()
    await I.seeInputValue("Zambia")
    await I.seeInputIsFocused()
  })

  test("typing opens the list already filtered", async () => {
    await I.focusInput()
    await I.paste("mala")

    await I.seeContent()
    await I.seeItems(["Malawi", "Malaysia"])
    await I.seeItemIsHighlighted("Malawi")
  })

  test("a button outside opens it", async ({ ui }) => {
    await ui.clickButton("Toggle (external)")
    await I.seeContent()

    await I.clickItem("Canada")
    await I.dontSeeContent()
    await I.seeInputValue("Canada")
  })

  test("clicking outside closes it and brings back the chosen label", async ({ ui }) => {
    await ui.clickButton("Set to Togo")
    await I.seeInputValue("Togo")

    await I.focusInput()
    await I.pressKey("End")
    await I.type("zz")
    await I.seeContent()

    await I.clickOutside()
    await I.dontSeeContent()
    await I.seeInputValue("Togo")
  })

  test("closing with the trigger brings back the chosen label", async ({ ui }) => {
    await ui.clickButton("Set to Togo")
    await I.focusInput()
    await I.pressKey("End")
    await I.type("zz")
    await I.seeInputValue("Togozz")

    await I.clickTrigger()
    await I.dontSeeContent()
    await I.seeInputValue("Togo")
  })

  test("Escape brings back a value cleared by emptying the text", async ({ ui }) => {
    await ui.clickButton("Set to Togo")
    await I.focusInput()
    await I.pressKey("ControlOrMeta+A")
    await I.pressKey("Backspace")
    await ui.see("selectedItems: N/A")
    await I.type("mal")
    await I.seeContent()

    await I.pressKey("Escape")
    await I.dontSeeContent()
    await I.seeInputValue("Togo")
    await ui.see("selectedItems: Togo")
  })
})
