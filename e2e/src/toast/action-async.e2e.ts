import { ToastModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: ToastModel

test.describe("toast / async action", () => {
  test.beforeEach(async ({ page }) => {
    I = new ToastModel({ page })
    await page.goto("/toast/action-async")
  })

  test("stays open while an action that prevents the dismiss runs", async ({ page }) => {
    await page.getByRole("button", { name: "Archive message", exact: true }).click()
    await I.clickActionTrigger()
    await expect(page.locator("[data-toast-title]")).toHaveText("Undoing…")

    await expect(page.getByText("Message in inbox")).toBeVisible()
    await I.seeNumberOfToasts(0)
  })

  test("stays open for a retry when the action fails", async ({ page }) => {
    await page.getByLabel("Fail the undo").check()
    await page.getByRole("button", { name: "Archive message", exact: true }).click()
    await I.clickActionTrigger()

    await expect(page.locator("[data-toast-title]")).toHaveText("Couldn't undo. Try again.")
    await I.seeNumberOfToasts(1)
  })
})
