import { SwitchModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: SwitchModel

test.describe("switch / form", () => {
  test.beforeEach(async ({ page }) => {
    I = new SwitchModel({ page })
    await page.goto("/switch/form")
  })

  test("is marked as required", async () => {
    await I.seeIsRequired()
  })

  test("sends its value while on, and nothing while off", async ({ ui }) => {
    await I.click()
    await ui.clickButton("Subscribe")
    await ui.see("newsletter=yes")

    await I.click()
    await ui.clickButton("Subscribe")
    await ui.see("(no fields sent)")
  })

  test("Enter submits the form without toggling", async ({ ui }) => {
    await I.focus()

    await I.pressKey("Enter")
    await ui.see("(no fields sent)")
    await I.dontSeeIsChecked()
  })

  test("turns off on form reset, then on again", async ({ ui }) => {
    await I.click()
    await I.seeIsChecked()

    await ui.clickButton("Reset")
    await I.dontSeeIsChecked()

    await ui.clickButton("Subscribe")
    await ui.see("(no fields sent)")

    await I.click()
    await I.seeIsChecked()
  })
})
