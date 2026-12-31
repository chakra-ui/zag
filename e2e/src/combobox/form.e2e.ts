import { ComboboxModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const seeSubmitCount = (page: Page, count: number) => expect(page.getByTestId("submit-count")).toHaveText(String(count))

const seeLastSubmit = (page: Page, value: string) => expect(page.getByTestId("last-submit")).toHaveText(value)

let I: ComboboxModel

test.describe("combobox / form", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/form")
  })

  test("[keyboard] Enter on highlighted item selects and does not submit form", async ({ page, controls }) => {
    await controls.bool("autoHighlight", false)

    await I.focusInput()
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Zambia")

    await I.pressKey("Enter")
    await I.seeInputValue("Zambia")
    await I.dontSeeContent()
    await seeSubmitCount(page, 0)
  })

  test("[no highlight / rejected value] Enter does not submit when typed value won't be accepted", async ({
    page,
    controls,
  }) => {
    await controls.bool("autoHighlight", false)

    await I.focusInput()
    await I.type("z")
    await I.seeContent()
    await I.dontSeeHighlightedItem()

    await I.pressKey("Enter")
    await seeSubmitCount(page, 0)
  })

  test("[autoHighlight] Enter selects auto-highlighted item and does not submit", async ({ page, controls }) => {
    await controls.bool("autoHighlight", true)

    await I.focusInput()
    await I.type("z")
    await I.seeItemIsHighlighted("Zambia")

    await I.pressKey("Enter")
    await I.seeInputValue("Zambia")
    await seeSubmitCount(page, 0)
  })

  test("[allowCustomValue + highlight] Enter selects highlighted item and does not submit", async ({
    page,
    controls,
  }) => {
    await controls.bool("autoHighlight", false)
    await controls.bool("allowCustomValue", true)

    await I.focusInput()
    await I.type("z")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Zambia")

    await I.pressKey("Enter")
    await I.seeInputValue("Zambia")
    await seeSubmitCount(page, 0)
  })

  test("[allowCustomValue] Enter submits custom value on first press", async ({ page, controls }) => {
    await controls.bool("autoHighlight", false)
    await controls.bool("allowCustomValue", true)

    await I.focusInput()
    await I.type("my custom country")
    await I.dontSeeHighlightedItem()

    await I.pressKey("Enter")
    await seeSubmitCount(page, 1)
    await seeLastSubmit(page, "my custom country")
  })

  test("submits the selected item's value, not its label", async ({ page, ui }) => {
    await I.focusInput()
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Zambia")
    await I.pressKey("Enter")
    await I.seeInputValue("Zambia")

    await ui.clickButton("Submit")
    await seeLastSubmit(page, "ZA")
  })

  test("[required] blocks submitting until an item is chosen", async ({ page, controls, ui }) => {
    await controls.bool("required")
    await ui.clickButton("Submit")
    await seeSubmitCount(page, 0)

    await I.focusInput()
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Zambia")
    await I.pressKey("Enter")
    await I.seeInputValue("Zambia")
    await ui.clickButton("Submit")
    await seeSubmitCount(page, 1)
  })

  test("[allowCustomValue] submits typed text over a previous selection", async ({ page, controls }) => {
    await controls.bool("autoHighlight", false)
    await controls.bool("allowCustomValue", true)

    await I.focusInput()
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Zambia")
    await I.pressKey("Enter")
    await I.seeInputValue("Zambia")

    await I.fillInput("Atlantis")
    await I.pressKey("Enter")
    await seeLastSubmit(page, "Atlantis")
  })

  test("resetting the form restores the initial value", async () => {
    await I.focusInput()
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.seeInputValue("Zambia")
    await I.seeFormValue(["ZA"])

    await I.resetForm()
    await I.seeInputValue("")
    await I.seeFormValue([""])
  })

  test("Enter submits the form once the list is closed", async ({ page }) => {
    await I.focusInput()
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.seeInputValue("Zambia")
    await I.dontSeeContent()
    await seeSubmitCount(page, 0)

    await I.pressKey("Enter")
    await seeSubmitCount(page, 1)
    await seeLastSubmit(page, "ZA")
  })

  test("[disabled] leaves the value out of the submission", async ({ page, controls, ui }) => {
    await I.focusInput()
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.seeFormValue(["ZA"])

    await controls.bool("disabled")
    await I.seeFormValue([])
    await ui.clickButton("Submit")
    await seeSubmitCount(page, 1)
    await seeLastSubmit(page, "")
  })

  test("[readOnly] still submits the value", async ({ page, controls, ui }) => {
    await I.focusInput()
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.seeFormValue(["ZA"])

    await controls.bool("readOnly")
    await ui.clickButton("Submit")
    await seeLastSubmit(page, "ZA")
  })

  test("[required] a blocked submit moves focus to the input", async ({ controls, ui }) => {
    await controls.bool("required")
    await ui.clickButton("Submit")
    await I.seeInputIsFocused()
  })

  test("[required] clearing the value blocks submitting again", async ({ page, controls, ui }) => {
    await controls.bool("required")
    await I.focusInput()
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.seeFormValue(["ZA"])

    await I.clickClearTrigger()
    await I.seeFormValue([""])
    await ui.clickButton("Submit")
    await seeSubmitCount(page, 0)
  })
})
