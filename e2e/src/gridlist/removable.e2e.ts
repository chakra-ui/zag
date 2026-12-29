import { GridListModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: GridListModel

test.describe("gridlist / removed items", () => {
  test.beforeEach(async ({ page }) => {
    I = new GridListModel({ page })
    await page.goto("/gridlist/removable")
  })

  test("deleting a row from its button focuses the next row", async () => {
    await I.focusItem("Starred")
    await I.pressKey("ArrowRight")
    await I.pressKey("Enter")
    await I.seeItemIsFocused("Sent")

    await I.pressKey("ArrowUp")
    await I.seeItemIsFocused("Inbox")
  })

  test("deleting the last row focuses the previous row", async () => {
    await I.focusItem("Trash")
    await I.pressKey("ArrowRight")
    await I.pressKey("Enter")
    await I.seeItemIsFocused("Spam")

    await I.pressKey("ArrowUp")
    await I.seeItemIsFocused("Archive")
  })

  test("skips a disabled row", async () => {
    await I.focusItem("Sent")
    await I.pressKey("ArrowRight")
    await I.pressKey("Enter")
    await I.seeItemIsFocused("Archive")
  })

  test("deleting with the pointer focuses the row after the deleted one", async () => {
    await I.focusItem("Inbox")
    await I.clickItemButton("Archive", "Delete")
    await I.seeItemIsFocused("Spam")
  })

  test("deleting rows in a row keeps moving focus", async () => {
    await I.focusItem("Inbox")
    await I.pressKey("ArrowRight")
    await I.pressKey("Enter")
    await I.seeItemIsFocused("Starred")

    await I.pressKey("ArrowRight")
    await I.pressKey("Enter")
    await I.seeItemIsFocused("Sent")
  })

  test("deleting the only row focuses the grid", async ({ page }) => {
    const filter = page.getByRole("textbox", { name: "Filter mailboxes" })
    await filter.fill("Inbox")
    await I.focusItem("Inbox")
    await I.pressKey("ArrowRight")
    await I.pressKey("Enter")

    await expect(page.getByRole("grid")).toBeFocused()
    await I.pressKey("Shift+Tab")
    await expect(filter).toBeFocused()
  })

  test("removing a row leaves focus outside the grid alone", async ({ page }) => {
    const filter = page.getByRole("textbox", { name: "Filter mailboxes" })
    await I.focusItem("Inbox")
    await filter.fill("Trash")

    await expect(page.getByRole("row")).toHaveCount(1)
    await expect(filter).toBeFocused()
  })
})
