import { DialogModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: DialogModel

test.describe("dialog / delayed close", () => {
  test.beforeEach(async ({ page }) => {
    I = new DialogModel({ locator: page.getByRole("dialog") })
    await page.goto("/dialog/delayed-close")

    await page.getByRole("button", { name: "Delayed open" }).click()
    await I.seeFocusInside()
  })

  test("returns focus, then hides after the exit animation", async ({ page }) => {
    await I.pressKey("Escape")

    await expect(page.getByRole("button", { name: "Delayed open" })).toBeFocused()
    await I.dontSeeContent()
  })

  test("can open again during the exit animation", async ({ page }) => {
    await I.pressKey("Escape")
    await expect(page.getByRole("button", { name: "Delayed open" })).toBeFocused()

    await I.pressKey("Enter")
    await expect(page.getByText("machine - isOpen: true")).toBeVisible()
    await I.seeFocusInside()
  })
})
