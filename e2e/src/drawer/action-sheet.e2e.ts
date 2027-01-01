import { DrawerModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: DrawerModel

test.describe("drawer / action sheet", () => {
  test.beforeEach(async ({ page }) => {
    I = new DrawerModel({ page })
    await page.goto("/drawer/action-sheet")
  })

  test("Tab cycles through the actions", async ({ page }) => {
    await I.clickTrigger()
    await expect(page.getByRole("button", { name: "Edit Profile" })).toBeFocused()

    await I.pressKey("Shift+Tab")
    await expect(page.getByRole("button", { name: "Cancel" })).toBeFocused()

    await I.pressKey("Tab")
    await expect(page.getByRole("button", { name: "Edit Profile" })).toBeFocused()
  })

  test("picking an action closes it and returns focus to the trigger", async ({ ui }) => {
    await I.clickTrigger()
    await I.seeContent()

    await ui.clickButton("Change Avatar")

    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })
})
