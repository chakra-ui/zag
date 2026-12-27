import { GridListModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: GridListModel

test.describe("gridlist / nested buttons", () => {
  test.beforeEach(async ({ page }) => {
    I = new GridListModel({ page })
    await page.goto("/gridlist/basic")
  })

  test("clicking a button inside a row should not select the row", async () => {
    await I.clickItemButton("Sent", "Edit")
    await I.dontSeeItemIsSelected("Sent")
  })

  test("clicking the row itself should still select it", async () => {
    await I.clickItem("Sent")
    await I.seeItemIsSelected("Sent")
  })
})

test.describe("gridlist / range selection", () => {
  test.beforeEach(async ({ page }) => {
    I = new GridListModel({ page })
    await page.goto("/gridlist/basic")
  })

  test("shift click selects the range from the last clicked row", async () => {
    await I.clickItem("Inbox")
    await I.clickItem("Drafts", { modifiers: ["Shift"] })

    await I.seeItemIsSelected("Inbox")
    await I.seeItemIsSelected("Starred")
    await I.seeItemIsSelected("Sent")
    await I.seeItemIsSelected("Drafts")
    await I.dontSeeItemIsSelected("Archive")
  })

  test("a shorter shift click shrinks the range", async () => {
    await I.clickItem("Inbox")
    await I.clickItem("Drafts", { modifiers: ["Shift"] })
    await I.clickItem("Starred", { modifiers: ["Shift"] })

    await I.seeItemIsSelected("Starred")
    await I.dontSeeItemIsSelected("Sent")
    await I.dontSeeItemIsSelected("Drafts")
  })
})

test.describe("gridlist / select all", () => {
  test.beforeEach(async ({ page }) => {
    I = new GridListModel({ page })
    await page.goto("/gridlist/basic")
  })

  test("ctrl+a selects every item", async () => {
    await I.clickItem("Inbox")
    await I.pressKey("ControlOrMeta+a")

    await I.seeItemIsSelected("Starred")
    await I.seeItemIsSelected("Trash")
  })

  test("[disallowSelectAll] ctrl+a keeps the selection", async ({ controls }) => {
    await controls.bool("disallowSelectAll")
    await I.clickItem("Inbox")
    await I.pressKey("ControlOrMeta+a")

    await I.seeItemIsSelected("Inbox")
    await I.dontSeeItemIsSelected("Starred")
  })
})

test.describe("gridlist / selection modes", () => {
  test.beforeEach(async ({ page }) => {
    I = new GridListModel({ page })
    await page.goto("/gridlist/basic")
  })

  test("[extended] arrow keys move the selection", async ({ controls }) => {
    await controls.select("selectionMode", "extended")
    await I.clickItem("Inbox")
    await I.pressKey("ArrowDown")

    await I.seeItemIsSelected("Starred")
    await I.dontSeeItemIsSelected("Inbox")
  })

  test("[deselectable=false] escape keeps the selection", async ({ controls }) => {
    await controls.bool("deselectable", false)
    await I.clickItem("Inbox")
    await I.pressKey("Escape")

    await I.seeItemIsSelected("Inbox")
  })

  test("[deselectable=false] unchecking the last item keeps it", async ({ controls }) => {
    await controls.bool("deselectable", false)
    await I.clickItem("Inbox")
    await I.clickItem("Inbox")

    await I.seeItemIsSelected("Inbox")
  })
})

test.describe("gridlist / typeahead", () => {
  test.beforeEach(async ({ page }) => {
    I = new GridListModel({ page })
    await page.goto("/gridlist/basic")
  })

  test("lowercase a moves focus to the matching row", async () => {
    await I.focusItem("Inbox")
    await I.type("a")
    await I.seeItemIsFocused("Archive")
  })

  test("Space typed during a search doesn't select the row or scroll the page", async ({ ui }) => {
    await ui.resizeWindow({ width: 1000, height: 300 })
    await I.focusItem("Inbox")
    await ui.watchScroll()

    await I.type("inb ")
    await ui.dontSeeScroll()
    await I.seeItemIsFocused("Inbox")
    await I.dontSeeItemIsSelected("Inbox")
  })
})
