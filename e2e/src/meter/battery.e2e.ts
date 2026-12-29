import { MeterModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"

let I: MeterModel

const clickSet = (page: Page, label: string) => page.getByRole("button", { name: `Set ${label}`, exact: true }).click()

test.describe("meter / battery", () => {
  test.beforeEach(async ({ page }) => {
    I = new MeterModel({ page })
    await page.goto("/meter/battery")
  })

  test("should treat a high value as optimal", async ({ page }) => {
    await clickSet(page, "90%")
    await I.seeValue(90)
    await I.seeValueState("optimal")

    await clickSet(page, "50%")
    await I.seeValue(50)
    await I.seeValueState("suboptimal")

    await clickSet(page, "10%")
    await I.seeValue(10)
    await I.seeValueState("least-optimal")
  })
})
