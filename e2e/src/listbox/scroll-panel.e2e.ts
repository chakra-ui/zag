import { ListboxModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ListboxModel

test.describe("listbox / scroll panel", () => {
  test.beforeEach(async ({ page }) => {
    I = new ListboxModel({ page })
    await page.goto("/listbox/scroll-panel")
  })

  test("the first click selects an item without scrolling the panel", async ({ ui }) => {
    await ui.watchScroll()
    await I.clickItem("Item 3")
    await I.seeValue(["3"])
    await ui.dontSeeScroll()
  })
})
