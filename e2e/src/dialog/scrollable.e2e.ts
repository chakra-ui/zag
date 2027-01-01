import { DialogModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const closeButton = (page: Page) => page.getByRole("button", { name: "Close" })
const field = (page: Page, name: string) => page.getByRole("textbox", { name, exact: true })

let I: DialogModel

test.describe("dialog / scrollable", () => {
  test.beforeEach(async ({ page }) => {
    I = new DialogModel({ page })
    await page.goto("/dialog/scrollable")

    await I.clickTrigger()
    await I.seeCloseTriggerIsFocused()
  })

  test("stays at the top when it opens", async ({ page }) => {
    await expect(closeButton(page)).toBeInViewport()
    await expect(field(page, "Field 20")).not.toBeInViewport()
  })

  test("scrolls to the last field when Shift+Tab wraps", async ({ page }) => {
    await I.pressKey("Shift+Tab")
    await expect(field(page, "Field 20")).toBeFocused()
    await expect(field(page, "Field 20")).toBeInViewport()
  })

  test("scrolls to the first button when Tab wraps", async ({ page }) => {
    await field(page, "Field 20").focus()
    await expect(closeButton(page)).not.toBeInViewport()

    await I.pressKey("Tab")
    await I.seeCloseTriggerIsFocused()
    await expect(closeButton(page)).toBeInViewport()
  })
})
