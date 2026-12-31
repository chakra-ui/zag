import { ComboboxModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ComboboxModel

test.describe("combobox / revert text", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/basic")
  })

  test("emptying the text clears the value", async ({ ui }) => {
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("Enter")
    await ui.see("selectedItems: Malawi")

    await I.pressKey("ControlOrMeta+A")
    await I.pressKey("Backspace")
    await ui.see("selectedItems: N/A")
  })

  test("Escape brings back the value emptying the text cleared", async ({ ui }) => {
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("Enter")
    await I.seeInputValue("Malawi")

    await I.pressKey("ControlOrMeta+A")
    await I.pressKey("Backspace")
    await ui.see("selectedItems: N/A")

    await I.pressKey("Escape")
    await I.dontSeeContent()
    await I.seeInputValue("Malawi")
    await ui.see("selectedItems: Malawi")
  })

  test("Escape brings back the value after emptying and typing again", async ({ ui }) => {
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("Enter")
    await I.seeInputValue("Malawi")

    await I.pressKey("ControlOrMeta+A")
    await I.pressKey("Backspace")
    await I.focusInput()
    await I.type("zam")
    await I.seeItemIsHighlighted("Zambia")

    await I.pressKey("Escape")
    await I.seeInputValue("Malawi")
    await ui.see("selectedItems: Malawi")
  })

  test("Escape restores the chosen label over typed text in one press", async () => {
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("Enter")
    await I.seeInputValue("Malawi")

    await I.pressKey("ControlOrMeta+A")
    await I.focusInput()
    await I.type("zzz")
    await I.seeContent()

    await I.pressKey("Escape")
    await I.dontSeeContent()
    await I.seeInputValue("Malawi")
  })

  test("clicking outside after emptying the text keeps it empty", async ({ ui }) => {
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("Enter")
    await I.seeInputValue("Malawi")

    await I.pressKey("ControlOrMeta+A")
    await I.pressKey("Backspace")
    await I.seeContent()

    await I.clickOutside()
    await I.dontSeeContent()
    await I.seeInputValue("")
    await ui.see("selectedItems: N/A")
  })

  test("clicking outside reverts unmatched text", async () => {
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("Enter")
    await I.seeInputValue("Malawi")

    await I.pressKey("ControlOrMeta+A")
    await I.focusInput()
    await I.type("zzz")
    await I.seeContent()

    await I.clickOutside()
    await I.dontSeeContent()
    await I.seeInputValue("Malawi")
  })

  test("[autoHighlight=false] Enter drops text that matches nothing", async ({ controls }) => {
    await controls.bool("autoHighlight", false)
    await I.focusInput()
    await I.type("foo")
    await I.pressKey("Enter")
    await I.seeInputValue("")
  })

  test("[autoHighlight=false] Enter brings back the chosen label over text that matches nothing", async ({
    controls,
  }) => {
    await controls.bool("autoHighlight", false)
    await I.focusInput()
    await I.type("mal")
    await I.clickItem("Malawi")

    await I.pressKey("ControlOrMeta+A")
    await I.focusInput()
    await I.type("foo")
    await I.pressKey("Enter")

    await I.seeInputValue("Malawi")
  })

  test("moving focus elsewhere from code brings back the chosen label", async ({ page, ui }) => {
    await ui.clickButton("Set to Togo")
    await I.seeInputValue("Togo")

    await I.focusInput()
    await I.pressKey("End")
    await I.type("zz")
    await I.seeInputValue("Togozz")

    await page.getByRole("button", { name: "Set to Togo" }).focus()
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

    await I.clickOutside()
    await I.seeInputValue("Togo")
  })

  test("Escape after the clear button keeps the value empty", async ({ ui }) => {
    await ui.clickButton("Set to Togo")
    await I.seeInputValue("Togo")

    await I.clickClearTrigger()
    await I.seeInputValue("")

    await I.pressKey("Escape")
    await I.seeInputValue("")
    await ui.see("selectedItems: N/A")
  })

  test("Alt+ArrowUp closes the list and brings back the chosen label", async ({ ui }) => {
    await ui.clickButton("Set to Togo")
    await I.focusInput()
    await I.pressKey("End")
    await I.type("zz")
    await I.seeContent()

    await I.pressKey("Alt+ArrowUp")
    await I.dontSeeContent()
    await I.seeInputValue("Togo")
  })
})
