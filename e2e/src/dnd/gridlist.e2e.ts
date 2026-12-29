import { DndModel, GridListModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: DndModel
let list: GridListModel

test.describe("dnd / gridlist", () => {
  test.beforeEach(async ({ page }) => {
    I = new DndModel({ page })
    list = new GridListModel({ page })
    await page.goto("/dnd/gridlist")
  })

  test("arrow keys move between rows that are also drop targets", async () => {
    await list.focusItem("Inbox")

    await I.pressKey("ArrowDown")
    await list.seeItemIsFocused("Starred")

    await I.pressKey("ArrowUp")
    await list.seeItemIsFocused("Inbox")
  })
})
