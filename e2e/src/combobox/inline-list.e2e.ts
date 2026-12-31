import { ComboboxModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: ComboboxModel

test.describe("combobox / inline list", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/inline-list")
  })

  test("doesn't move focus into the input on mount", async ({ page }) => {
    await expect(page.getByRole("combobox")).not.toBeFocused()
  })

  test("Enter right after typing selects the first match", async ({ page }) => {
    await page.getByRole("combobox").focus()

    // hold animation frames so the keys land before the next one, like a fast typist
    await page.evaluate(() => {
      window.requestAnimationFrame = () => 0
    })
    await page.keyboard.insertText("Japan")
    await I.pressKey("Enter")

    await expect(page.getByText("Selected: Japan")).toBeVisible()
  })

  test("the list is always shown and never closes", async () => {
    await I.seeItem("Zambia")

    await I.focusInput()
    await I.pressKey("Escape")
    await I.seeItem("Zambia")

    await I.clickOutside()
    await I.seeItem("Zambia")
  })

  test("typing filters the list, and clicking an item chooses it", async ({ ui }) => {
    await I.focusInput()
    await I.type("mala")
    await I.seeItems(["Malawi", "Malaysia"])

    await I.clickItem("Malaysia")
    await ui.see("Selected: Malaysia")
  })

  test("ArrowUp highlights the last item", async () => {
    await I.focusInput()
    await I.pressKey("ArrowUp")
    await I.seeItemIsHighlighted("Tunisia")
  })
})
