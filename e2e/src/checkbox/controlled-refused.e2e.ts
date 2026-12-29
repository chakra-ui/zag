import { CheckboxModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let usage: CheckboxModel
let all: CheckboxModel

test.describe("checkbox / controlled-refused", () => {
  test.beforeEach(async ({ page }) => {
    usage = new CheckboxModel({ page, text: "Share usage data" })
    all = new CheckboxModel({ page, text: "Select all files" })
    await page.goto("/checkbox/controlled-refused")
  })

  test("a refused uncheck keeps it checked and in the form", async ({ page, ui }) => {
    await usage.click()
    await usage.seeIsChecked()

    await ui.clickButton("Submit")
    await expect(page.getByText("usage=on", { exact: true })).toBeVisible()
  })

  test("a refused uncheck by Space keeps it checked", async () => {
    await usage.focus()

    await usage.pressKey("Space")
    await usage.seeIsChecked()

    await usage.pressKey("Space")
    await usage.seeIsChecked()
  })

  test("a change answered with indeterminate stays out of the form", async ({ page, ui }) => {
    await all.click()
    await all.seeIsIndeterminate()

    await ui.clickButton("Submit")
    await expect(page.getByText("usage=on", { exact: true })).toBeVisible()
  })
})
