import { SwitchModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let twoFactor: SwitchModel
let beta: SwitchModel

test.describe("switch / controlled-refused", () => {
  test.beforeEach(async ({ page }) => {
    twoFactor = new SwitchModel({ page, text: "Two-factor authentication" })
    beta = new SwitchModel({ page, text: "Beta features" })
    await page.goto("/switch/controlled-refused")
  })

  test("a refused turn-on keeps it off and out of the form", async ({ ui }) => {
    await beta.click()
    await beta.dontSeeIsChecked()

    await ui.clickButton("Save")
    await ui.see("(no fields sent)")
  })

  test("an accepted turn-on, then a refused turn-off, keeps it on", async ({ ui }) => {
    await twoFactor.click()
    await twoFactor.seeIsChecked()

    await twoFactor.click()
    await twoFactor.seeIsChecked()

    await ui.clickButton("Save")
    await ui.see("twoFactor=on")
  })

  test("a refused change by Space keeps it off", async () => {
    await beta.focus()

    await beta.pressKey("Space")
    await beta.dontSeeIsChecked()
  })
})
