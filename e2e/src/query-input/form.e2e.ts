import { QueryInputModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const seeSubmissions = (page: Page, values: string[]) =>
  expect(page.locator("main output")).toHaveText(`submitted: ${JSON.stringify(values)}`)

let I: QueryInputModel

test.describe("query-input / form", () => {
  test.beforeEach(async ({ page }) => {
    I = new QueryInputModel({ page })
    await page.goto("/query-input/form")
  })

  test("Enter with nothing highlighted submits the form", async ({ page }) => {
    await I.clickInput()
    await I.pressKey("End")
    await I.type("crash")
    await I.pressKey("Enter")
    await seeSubmissions(page, ["bug crash"])
  })

  test("Enter on a suggestion picks it without submitting the form", async ({ page }) => {
    await I.clickInput()
    await I.pressKey("End")
    await I.type("au")
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.seeInputValue("bug author:")
    await seeSubmissions(page, [])
  })

  test("Enter submits the form when the only suggestion is disabled", async ({ page }) => {
    await I.clickInput()
    await I.pressKey("End")
    await I.type("dra")
    await I.seeItems(["draft"])
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await seeSubmissions(page, ["bug dra"])
  })

  test("reset restores the default text", async ({ ui }) => {
    await I.clickInput()
    await I.pressKey("End")
    await I.type("crash")
    await ui.clickButton("Reset")
    await I.seeInputValue("bug ")
  })

  test("reset before typing keeps the default text", async ({ ui }) => {
    await I.seeInputValue("bug ")
    await ui.clickButton("Reset")
    await ui.seeKeepsValue(I.page.getByRole("combobox"), "bug ")
  })
})
