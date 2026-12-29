import { QueryInputModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: QueryInputModel

test.describe("query-input / controlled", () => {
  test.beforeEach(async ({ page }) => {
    I = new QueryInputModel({ page })
    await page.goto("/query-input/controlled")
  })

  const seeValue = (page: Page, value: string) => expect(page.locator("main output")).toHaveText(`value: "${value}"`)

  test("typing the same text after an outside reset updates the value", async ({ page, ui }) => {
    await I.clickInput()
    await I.type("a")
    await seeValue(page, "a")

    await ui.clickButton("Reset")
    await I.seeInputValue("")
    await seeValue(page, "")

    await I.clickInput()
    await I.type("a")
    await seeValue(page, "a")
  })

  test("clearing a value set from outside updates the value", async ({ page, ui }) => {
    await ui.clickButton("Set to is:open")
    await I.seeInputValue("is:open")

    await I.clickInput()
    await I.pressKey("ControlOrMeta+a")
    await I.pressKey("Backspace")
    await I.seeInputValue("")
    await seeValue(page, "")
  })

  test("undo reverts a picked suggestion", async ({ page }) => {
    await I.clickInput()
    await I.type("i")
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.seeInputValue("is:")
    await seeValue(page, "is:")

    await I.pressKey("ControlOrMeta+z")
    await I.seeInputValue("i")
    await seeValue(page, "i")
  })
})
