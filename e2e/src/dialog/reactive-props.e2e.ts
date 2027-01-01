import { DialogModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: DialogModel

test.describe("dialog / reactive props", () => {
  test.beforeEach(async ({ page }) => {
    I = new DialogModel({ page })
    await page.goto("/dialog/reactive-props")
    await I.seeFocusInside()
  })

  test("[modal] changing it doesn't remount the content", async ({ page }) => {
    const input = page.getByPlaceholder("Inside the dialog...")
    await input.fill("draft")

    await page.getByRole("button", { name: "Minimize" }).last().click()
    await expect(page.getByRole("button", { name: "modal: false" })).toBeVisible()

    await I.seeContent()
    await expect(input).toHaveValue("draft")
  })

  test("[modal] Tab leaves the dialog only while it's false", async ({ page }) => {
    const closeTrigger = page.getByRole("dialog").getByRole("button").last()
    await closeTrigger.focus()
    await I.pressKey("Tab")
    await I.seeFocusInside()

    await page.getByRole("button", { name: "Minimize" }).last().click()
    await expect(page.getByRole("button", { name: "modal: false" })).toBeVisible()

    // The focus trap is released a moment after the page re-renders
    await expect(async () => {
      await closeTrigger.focus()
      await I.pressKey("Tab")
      await I.dontSeeFocusInside()
    }).toPass()
  })

  test("[modal] a press outside closes it only once it's modal again", async ({ page }) => {
    const modal = page.getByRole("button", { name: /^modal:/ })

    await page.getByRole("button", { name: "Minimize" }).last().click()
    await page.getByRole("button", { name: /^Outside button/ }).click()
    await I.seeContent()

    await modal.click()
    await modal.click()
    await expect(modal).toHaveText("modal: true")

    await I.clickOutside()
    await I.dontSeeContent()
  })
})
