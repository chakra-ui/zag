import { DndModel, TreeViewModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: DndModel
let tree: TreeViewModel

test.describe("dnd / virtualized tree", () => {
  test.beforeEach(async ({ page }) => {
    I = new DndModel({ page })
    tree = new TreeViewModel({ page })
    await page.goto("/dnd/virtualized-tree")
  })

  test("dragging below a row moves it there", async () => {
    await I.dragItemTo("file-1-3.tsx", "file-1-7.tsx", { placement: "after" })

    await tree.focusNode("file-1-7.tsx")
    await I.pressKey("ArrowDown")
    await tree.seeNodeIsFocused("file-1-3.tsx")
    await tree.seeNodeLevel({ label: "file-1-3.tsx", level: 2 })
  })

  test("holding a row over a closed folder opens it", async ({ ui }) => {
    await I.pressDragHandle("file-1-3.tsx")
    await I.movePointerTo("file-1-5.tsx")
    await I.seeIsDragging()

    await ui.pauseClock()
    await I.movePointerTo("archive", { placement: "on" })
    await ui.advanceTime(600)
    await tree.seeNodeIsExpanded("archive")
  })

  test("arrow left moves a folder's last row out", async () => {
    await tree.focusNode("file-1-18.tsx")
    await I.pressKey("Enter")

    await I.pressKey("ArrowLeft")
    await I.seeDropDepth(1)

    await I.pressKey("Enter")
    await tree.seeNodeLevel({ label: "file-1-18.tsx", level: 1 })
    await tree.seeNodeIsFocused("file-1-18.tsx")
  })

  test("a keyboard drag reaches rows that weren't rendered", async () => {
    await tree.focusNode("file-1-10.tsx")
    await tree.dontSeeNode("file-2-4.tsx")
    await I.pressKey("Enter")

    await I.pressKey("ArrowDown", 5)
    await I.seeDropTargetIsOver("file-1-15.tsx", "after")

    await I.pressKey("ArrowDown", 4)
    await I.seeDropTargetIsOver("file-2-1.tsx", "before")

    await I.pressKey("ArrowDown", 4)
    await I.seeDropTargetIsOver("file-2-4.tsx", "after")

    await I.pressKey("Enter")
    await tree.seeNodeIsFocused("file-1-10.tsx")
    await I.pressKey("ArrowUp")
    await tree.seeNodeIsFocused("file-2-4.tsx")
  })

  test("arrow up stops at the top of a keyboard drag", async () => {
    await tree.focusNode("archive")
    await I.pressKey("Enter")

    await I.pressKey("ArrowUp")
    await I.seeDropTargetIsOver("folder 1", "before")

    await I.pressKey("ArrowUp")
    await I.seeDropTargetIsOver("folder 1", "before")
  })
})
