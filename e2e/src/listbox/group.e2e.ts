import { ListboxModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ListboxModel

test.describe("listbox / group", () => {
  test.beforeEach(async ({ page }) => {
    I = new ListboxModel({ page })
    await page.goto("/listbox/group")
  })

  test("arrow keys move across groups", async () => {
    await I.focusList()
    await I.seeItemIsHighlighted("London")
    await I.pressKey("ArrowUp")
    await I.seeItemIsHighlighted("São Paulo")
  })

  test("should have no accessibility violation", async () => {
    await I.checkAccessibility()
  })
})
