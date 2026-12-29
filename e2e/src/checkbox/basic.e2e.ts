import { CheckboxModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: CheckboxModel

test.describe("checkbox / basic", () => {
  test.beforeEach(async ({ page }) => {
    I = new CheckboxModel({ page })
    await page.goto("/checkbox/basic")
  })

  test("should have no accessibility violation", async () => {
    await I.checkAccessibility()
  })

  test("toggles when clicked", async () => {
    await I.click()
    await I.seeIsChecked()

    await I.click()
    await I.seeIsUnchecked()
  })

  test("toggles once when its label is clicked", async () => {
    await I.clickLabel()
    await I.seeIsChecked()

    await I.clickLabel()
    await I.seeIsUnchecked()
  })

  test("shows the indicator only while checked", async () => {
    await I.dontSeeIndicator()

    await I.click()
    await I.seeIndicator()

    await I.click()
    await I.dontSeeIndicator()
  })

  test("is focused by Tab and toggles with Space", async ({ page }) => {
    await page.click("main")

    await I.pressKey("Tab")
    await I.seeIsFocused()

    await I.pressKey("Space")
    await I.seeIsChecked()

    await I.pressKey("Space")
    await I.seeIsUnchecked()
  })

  test("keeps focus on the input when the label is clicked", async ({ page }) => {
    let blurs = 0
    await page.exposeFunction("onCheckboxBlur", () => blurs++)
    await page.getByRole("checkbox", { name: "Accept terms and conditions" }).evaluate((input) => {
      input.addEventListener("blur", () => (window as any).onCheckboxBlur())
    })

    await I.clickLabel()
    await I.clickLabel()
    await I.clickLabel()

    await I.seeIsFocused()
    expect(blurs).toBe(0)
  })

  test("follows changes made through the api", async ({ ui }) => {
    await ui.clickButton("Check")
    await I.seeIsChecked()

    await ui.clickButton("Uncheck")
    await I.seeIsUnchecked()
  })

  test("goes back to its default on form reset, then toggles again", async () => {
    await I.click()
    await I.seeIsChecked()

    await I.resetForm()
    await I.seeIsUnchecked()

    await I.click()
    await I.seeIsChecked()
  })

  test("[disabled] can't be clicked or focused", async ({ page, controls }) => {
    await controls.bool("disabled", true)
    await I.seeIsDisabled()

    await I.click({ force: true })
    await I.seeIsUnchecked()

    await page.click("main")
    await I.pressKey("Tab")
    await I.dontSeeIsFocused()
  })
})
