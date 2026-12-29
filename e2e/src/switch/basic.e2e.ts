import { SwitchModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: SwitchModel

test.describe("switch / basic", () => {
  test.beforeEach(async ({ page }) => {
    I = new SwitchModel({ page })
    await page.goto("/switch/basic")
  })

  test("should have no accessibility violation", async () => {
    await I.checkAccessibility()
  })

  test("toggles when clicked", async () => {
    await I.click()
    await I.seeIsChecked()

    await I.click()
    await I.dontSeeIsChecked()
  })

  test("toggles once when its label is clicked", async () => {
    await I.clickLabel()
    await I.seeIsChecked()

    await I.clickLabel()
    await I.dontSeeIsChecked()
  })

  test("toggles with Space", async () => {
    await I.focus()
    await I.seeIsFocused()

    await I.pressKey("Space")
    await I.seeIsChecked()

    await I.pressKey("Space")
    await I.dontSeeIsChecked()
  })

  test("keeps focus on the input when the label is clicked", async ({ page }) => {
    let blurs = 0
    await page.exposeFunction("onSwitchBlur", () => blurs++)
    await page.getByRole("switch", { name: "Feature is disabled" }).evaluate((input) => {
      input.addEventListener("blur", () => (window as any).onSwitchBlur())
    })

    await I.clickLabel()
    await I.clickLabel()
    await I.clickLabel()

    await I.seeIsFocused()
    expect(blurs).toBe(0)
  })

  test("follows changes made through the api", async ({ ui }) => {
    await ui.clickButton("Toggle")
    await I.seeIsChecked()

    await ui.clickButton("Toggle")
    await I.dontSeeIsChecked()
  })

  test("[disabled] can't be clicked or focused", async ({ controls }) => {
    await controls.bool("disabled", true)
    await I.seeIsDisabled()

    await I.click({ force: true })
    await I.clickLabel({ force: true })
    await I.dontSeeIsChecked()
    await I.dontSeeIsFocused()
  })

  test("[readOnly] can be focused but not changed", async ({ controls }) => {
    await I.click()
    await I.seeIsChecked()

    await controls.bool("readOnly", true)
    await I.seeIsReadOnly()

    await I.click()
    await I.seeIsChecked()

    await I.clickLabel()
    await I.seeIsChecked()

    await I.focus()
    await I.seeIsFocused()

    await I.pressKey("Space")
    await I.seeIsChecked()
  })
})
