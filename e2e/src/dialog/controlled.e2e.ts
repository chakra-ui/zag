import { DialogModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: DialogModel

test.describe("dialog / controlled", () => {
  test.beforeEach(async ({ page }) => {
    I = new DialogModel({ locator: page.getByRole("dialog") })
    await page.goto("/dialog/controlled")

    await page.getByRole("button", { name: "Open Dialog" }).click()
    await I.seeFocusInside()
  })

  test("Escape closes it through onOpenChange", async ({ page }) => {
    await I.pressKey("Escape")

    await I.dontSeeContent()
    await expect(page.getByText("state - isOpen: false")).toBeVisible()
    await expect(page.getByText("machine - isOpen: false")).toBeVisible()
  })

  test("returns focus to the button that set the state", async ({ page }) => {
    await I.clickCloseTrigger()

    await I.dontSeeContent()
    await expect(page.getByRole("button", { name: "Open Dialog" })).toBeFocused()
  })
})
