import { ListboxModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: ListboxModel

test.describe("listbox / selection follows focus", () => {
  test.beforeEach(async ({ page }) => {
    I = new ListboxModel({ page })
    await page.goto("/listbox/selection-follows-focus")
  })

  test("arrow keys select as they move", async ({ page }) => {
    await I.focusList()
    await I.pressKey("ArrowRight")
    await I.seeValue(["month"])
    await expect(page.getByTestId("preview")).toHaveText("Showing the month view")
    await I.pressKey("ArrowLeft", 2)
    await I.seeValue(["day"])
  })
})
