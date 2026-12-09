import { ComboboxModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const seeSubmitCount = (page: Page, count: number) => expect(page.getByTestId("submit-count")).toHaveText(String(count))

const seeLastSubmit = (page: Page, value: string) => expect(page.getByTestId("last-submit")).toHaveText(value)

/** The value the form submits for the combobox */
const seeHiddenInputValue = (page: Page, value: string) =>
  expect(page.locator("form input[name]").first()).toHaveValue(value)

let I: ComboboxModel

test.describe("combobox / form", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/form")
  })

  test("the input controls a listbox containing the highlighted country", async ({ page }) => {
    test.skip(!!process.env.FRAMEWORK && process.env.FRAMEWORK !== "react", "React example")

    await I.focusInput()
    await I.pressKey("ArrowDown")

    const input = page.getByRole("combobox", { name: "Select country" })
    const listbox = page.getByRole("listbox", { name: "Select country" })
    await expect(listbox).toBeVisible()
    await expect(listbox).toHaveAttribute("id", /.+/)
    expect((await input.getAttribute("aria-controls"))?.split(/\s+/)).toContain(await listbox.getAttribute("id"))
    await expect(listbox.getByRole("option", { name: "Zambia" })).toHaveAttribute("data-highlighted", "")
    await I.seeHighlightedItemIsActiveDescendant()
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
    await I.typeInInput("z")
    await I.seeContent()
    await I.dontSeeHighlightedItem()

    await I.pressKey("Enter")
    await seeSubmitCount(page, 0)
  })

  test("[autoHighlight] Enter selects auto-highlighted item and does not submit", async ({ page, controls }) => {
    await controls.bool("autoHighlight", true)

    await I.focusInput()
    await I.typeInInput("z")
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
    await I.typeInInput("z")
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
    await I.typeInInput("my custom country")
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

  test("resetting the form restores the initial value", async ({ page }) => {
    await I.focusInput()
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.seeInputValue("Zambia")
    await seeHiddenInputValue(page, "ZA")

    await page.evaluate(() => document.querySelector("form")?.reset())
    await I.seeInputValue("")
    await seeHiddenInputValue(page, "")
  })
})
