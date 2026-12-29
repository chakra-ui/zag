import { SwitchModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let lowPower: SwitchModel
let background: SwitchModel

test.describe("switch / settings", () => {
  test.beforeEach(async ({ page }) => {
    lowPower = new SwitchModel({ page, text: "Low power mode" })
    background = new SwitchModel({ page, text: "Background refresh" })
    await page.goto("/switch/settings")
  })

  test("a switch disabled later keeps its value and can't be changed", async () => {
    await background.seeIsChecked()

    await lowPower.click()
    await background.seeIsDisabled()

    await background.click({ force: true })
    await background.seeIsChecked()
  })

  test("a switch enabled again can be changed", async () => {
    await lowPower.click()
    await background.seeIsDisabled()

    await lowPower.click()
    await background.dontSeeIsDisabled()

    await background.click()
    await background.dontSeeIsChecked()
  })
})
