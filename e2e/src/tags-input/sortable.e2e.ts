import { TagsInputModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: TagsInputModel

test.describe("tags-input / sortable", () => {
  test.beforeEach(async ({ page }) => {
    I = new TagsInputModel({ page })
    await page.goto("/tags-input/sortable")
  })

  test("moves the highlighted tag with alt + arrow keys and keeps focus in the input", async () => {
    await I.focusInput()
    await I.pressKey("ArrowLeft")
    await I.seeHighlightedItem("Ship")

    await I.pressKey("Alt+ArrowLeft")
    await I.seeItems(["Design", "Build", "Ship", "Test"])
    await I.seeHighlightedItem("Ship")
    await I.seeInputIsFocused()
  })
})
