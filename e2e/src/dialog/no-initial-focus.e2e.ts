import { DialogModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: DialogModel

test.describe("dialog / no initial focus", () => {
  test.beforeEach(async ({ page }) => {
    I = new DialogModel({ locator: page.getByRole("dialog") })
    await page.goto("/dialog/no-initial-focus")

    const outsideInput = page.getByPlaceholder("Type here, then open the dialog")
    await outsideInput.focus()
    await expect(outsideInput).toBeFocused()

    // open from code, as a timer would, so nothing is pressed
    await page.getByTestId("open-button").evaluate((node: HTMLButtonElement) => node.click())
    await I.seeContent()
  })

  // the page outside a modal is inert, so focus can't stay on the input
  test("focuses the content, not a control, when initialFocusEl returns false", async () => {
    await I.seeContentIsFocused()
  })

  test("keeps Tab inside", async () => {
    await I.seeContentIsFocused()

    await I.pressKey("Tab")
    await I.seeFocusInside()
  })

  test("closes on Escape", async () => {
    await I.pressKey("Escape")
    await I.dontSeeContent()
  })
})
