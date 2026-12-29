import { InputMaskModel } from "../../models/input-mask.model"
import { test, type Page } from "../../_test"

let I: InputMaskModel

const goto = (page: Page, url: string) => page.goto(url, { waitUntil: "networkidle" })

test.describe("input-mask / amount", () => {
  test.beforeEach(async ({ page }) => {
    I = new InputMaskModel({ page })
    await goto(page, "/input-mask/amount")
    await I.focusInput()
  })

  test("groups the amount in the locale's format", async () => {
    await I.type("1234,5")
    await I.seeValue("1.234,5 €")
    await I.seeRawValue("1234.5")
  })

  test("reads a typed `.` as the locale's decimal mark", async () => {
    await I.type("12.5")
    await I.seeValue("12,5 €")
  })

  test("drops leading zeros when focus leaves", async () => {
    await I.type("007")
    await I.focusNextButton()
    await I.seeValue("7 €")
    await I.seeRawValue("7")
  })
})
