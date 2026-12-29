import { CheckboxModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: CheckboxModel

test.describe("checkbox / controlled", () => {
  test.beforeEach(async ({ page }) => {
    I = new CheckboxModel({ page })
    await page.goto("/checkbox/controlled")
  })

  test("a click the parent accepts checks it", async ({ ui }) => {
    await I.click()
    await I.seeIsChecked()
    await ui.see("checked: true")
  })

  test("follows a change from outside", async ({ ui }) => {
    await ui.clickButton("Toggle from outside")
    await I.seeIsChecked()

    await ui.clickButton("Toggle from outside")
    await I.seeIsUnchecked()
  })
})
