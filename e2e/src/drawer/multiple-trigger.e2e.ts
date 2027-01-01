import { DrawerModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: DrawerModel

test.describe("drawer / multiple triggers", () => {
  test.beforeEach(async ({ page }) => {
    I = new DrawerModel({ locator: page.getByRole("table") })
    await page.goto("/drawer/multiple-trigger")
  })

  test("shows the record of the trigger that opened it", async ({ page }) => {
    await I.clickTrigger({ value: "2" })
    await expect(page.getByRole("dialog", { name: "Edit Bob Smith" })).toBeVisible()

    await I.pressKey("Escape")
    await I.dontSeeContent({ value: "2" })

    await I.clickTrigger({ value: "3" })
    await expect(page.getByRole("dialog", { name: "Edit Carol Davis" })).toBeVisible()
  })

  test("returns focus to the trigger that opened it", async () => {
    await I.clickTrigger({ value: "3" })
    await I.seeContent({ value: "3" })

    await I.pressKey("Escape")

    await I.dontSeeContent({ value: "3" })
    await I.seeTriggerIsFocused({ value: "3" })
  })
})
