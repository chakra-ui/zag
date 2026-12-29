import { SwitchModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: SwitchModel

test.describe("switch / controlled", () => {
  test.beforeEach(async ({ page }) => {
    I = new SwitchModel({ page })
    await page.goto("/switch/controlled")
  })

  test("a click the parent accepts turns it on and puts it in the form", async ({ ui }) => {
    await I.click()
    await I.seeIsChecked()

    await ui.clickButton("Save")
    await ui.see("notifications=on")
  })

  test("a change from outside moves the switch and the form", async ({ ui }) => {
    await ui.clickButton("Toggle from outside")
    await I.seeIsChecked()

    await ui.clickButton("Toggle from outside")
    await I.dontSeeIsChecked()

    await ui.clickButton("Save")
    await ui.see("(no fields sent)")
  })
})
