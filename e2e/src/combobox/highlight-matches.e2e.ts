import { ComboboxModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: ComboboxModel

test.describe("combobox / highlight matches", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/highlight-matches")
  })

  test("marks the typed part of each match", async ({ page }) => {
    await I.focusInput()
    await I.type("mala")
    await I.seeItems(["Malawi", "Malaysia"])
    await expect(page.locator("mark")).toHaveText(["Mala", "Mala"])

    await I.pressKey("Backspace")
    await expect(page.locator("mark")).toHaveText(["Mal", "Mal", "Mal", "Mal", "Mal"])
  })

  test("a chosen label isn't a query, so reopening shows every item unmarked", async ({ page }) => {
    await I.focusInput()
    await I.type("malt")
    await I.clickItem("Malta")
    await I.seeInputValue("Malta")

    await I.clickTrigger()
    await I.seeItem("Zambia")
    await I.seeItemIsHighlighted("Malta")
    await expect(page.locator("mark")).toHaveCount(0)
  })
})
