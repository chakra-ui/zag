import { SwitchModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: SwitchModel

test.beforeEach(async ({ page }) => {
  I = new SwitchModel({ page })
  await page.goto("/switch/basic")
})

test("should have no accessibility violation", async () => {
  await I.checkAccessibility()
})

test("should be checked when clicked", async () => {
  await I.click()
  await I.seeIsChecked()
})

test("should be focused when page is tabbed", async () => {
  await I.focus()
  await I.seeIsFocused()
})

test("should be checked when spacebar is pressed while focused", async () => {
  await I.focus()
  await I.pressKey(" ")
  await I.seeIsChecked()
})

test("should have disabled attributes when disabled", async ({ controls }) => {
  await controls.bool("disabled", true)
  await I.seeIsDisabled()
})

test("should not be focusable when disabled", async ({ controls }) => {
  await controls.bool("disabled", true)
  await I.clickLabel({ force: true })
  await I.dontSeeIsFocused()
})

test("input is not blurred on label click", async ({ page }) => {
  let blurs = 0
  await page.exposeFunction("onSwitchBlur", () => blurs++)
  await page.locator("[data-switch-root] input").evaluate((input) => {
    input.addEventListener("blur", () => (window as any).onSwitchBlur())
  })

  await I.clickLabel()
  await I.clickLabel()
  await I.clickLabel()

  expect(blurs).toBe(0)
})
