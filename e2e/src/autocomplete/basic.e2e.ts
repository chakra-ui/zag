import { AutocompleteModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const output = (page: Page) => page.getByTestId("output")

const clickSubmit = (page: Page) => page.getByRole("button", { name: "Submit" }).click()

async function seeSubmitted(page: Page, value: string | null) {
  const text = value == null ? "—" : JSON.stringify(value)
  await expect(output(page)).toContainText(`submitted: ${text}`)
}

async function seeValue(page: Page, value: string) {
  await expect(output(page)).toContainText(`value: ${JSON.stringify(value)}`)
}

let I: AutocompleteModel

test.describe("autocomplete", () => {
  test.beforeEach(async ({ page }) => {
    I = new AutocompleteModel({ page })
    await page.goto("/autocomplete/basic")
  })

  test("[keyboard] Escape closes and keeps the typed text", async ({ page }) => {
    await I.focusInput()
    await I.type("ca")
    await I.pressKey("ArrowDown")
    await I.pressKey("Escape")
    await I.dontSeeContent()
    await I.seeInputValue("ca")
    await seeValue(page, "ca")
  })

  test("[keyboard] Enter on a suggestion fills it in without submitting", async ({ page }) => {
    await I.focusInput()
    await I.type("ca")
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.dontSeeContent()
    await seeValue(page, "Canada")
    await seeSubmitted(page, null)
  })

  test("[keyboard] Enter with nothing highlighted submits the typed text", async ({ page }) => {
    await I.focusInput()
    await I.type("zz")
    await I.pressKey("Enter")
    await seeSubmitted(page, "zz")
  })

  test("[submitOnSelect] choosing a suggestion submits the form", async ({ page, controls }) => {
    await controls.bool("submitOnSelect")
    await I.focusInput()
    await I.type("ca")
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await seeSubmitted(page, "Canada")
  })

  test("[submitOnSelect] clicking a suggestion submits the form", async ({ page, controls }) => {
    await controls.bool("submitOnSelect")
    await I.focusInput()
    await I.type("ca")
    await I.clickItem("Canada")
    await seeSubmitted(page, "Canada")
  })

  test("[keyboard] Tab closes the list and leaves in one press", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.pressKey("Tab")
    await I.dontSeeContent()
    await I.dontSeeInputIsFocused()
  })

  test("[pointer] clicking a suggestion fills it in and keeps focus", async ({ page }) => {
    await I.focusInput()
    await I.type("ca")
    await I.clickItem("Canada")
    await seeValue(page, "Canada")
    await I.dontSeeContent()
    await I.seeInputIsFocused()
  })

  test("[pointer] the clear trigger empties the text and keeps focus", async () => {
    await I.focusInput()
    await I.type("ca")
    await I.clickClearTrigger()
    await I.seeInputValue("")
    await I.seeInputIsFocused()
  })

  test("[keyboard] typing in the middle keeps the caret in place", async ({ controls, ui }) => {
    await controls.select("mode", "both")
    await I.focusInput()
    await I.type("xyz")
    await I.pressKey("Home")
    await I.pressKey("ArrowRight")
    await I.type("a")
    await I.seeInputValue("xayz")
    await ui.seeCaretAt(2)
  })

  test("[readOnly] does not complete or change the text", async ({ controls }) => {
    await controls.select("mode", "both")
    await controls.bool("readOnly")
    await I.seeInputMode("none")
    await I.focusInput()
    await I.type("ca")
    await I.seeInputValue("")
  })

  test("[disabled] does not open or take input", async ({ controls }) => {
    await controls.bool("disabled")
    await I.seeInputIsDisabled()
    await I.clickTrigger({ force: true })
    await I.dontSeeContent()
  })

  test("[required] blocks submitting an empty field", async ({ page, controls }) => {
    await controls.bool("required")
    await clickSubmit(page)
    await seeSubmitted(page, null)

    await I.focusInput()
    await I.type("ca")
    await clickSubmit(page)
    await seeSubmitted(page, "ca")
  })
})
