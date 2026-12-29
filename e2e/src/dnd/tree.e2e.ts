import { DndModel, TreeViewModel } from "@zag-js/testing/playwright"
import { test, expect } from "../../_test"

let I: DndModel
let tree: TreeViewModel

test.describe("dnd / tree", () => {
  test.beforeEach(async ({ page }) => {
    I = new DndModel({ page })
    tree = new TreeViewModel({ page })
    await page.goto("/dnd/tree-dnd")
  })

  test("arrow keys move between rows", async () => {
    await tree.focusNode("src")

    await I.pressKey("ArrowDown")
    await tree.seeNodeIsFocused("app.tsx")

    await I.pressKey("ArrowUp")
    await tree.seeNodeIsFocused("src")
  })

  test("tab leaves the tree instead of stopping on each handle", async () => {
    await tree.focusNode("app.tsx")

    await I.pressKey("Tab")

    await tree.dontSeeNodeIsFocused("index.ts")
    await I.dontSeeDragHandleIsFocused("app.tsx")
    await I.dontSeeDragHandleIsFocused("index.ts")
  })

  test("arrow right reaches the handle of a file and an open folder", async () => {
    await tree.focusNode("app.tsx")
    await I.pressKey("ArrowRight")
    await I.seeDragHandleIsFocused("app.tsx")

    await tree.focusNode("src")
    await I.pressKey("ArrowRight")
    await I.seeDragHandleIsFocused("src")
  })

  test("keyboard drop moves the row and keeps it focused", async () => {
    await tree.focusNode("README.md")
    await I.pressKey("ArrowRight")
    await I.pressKey("Enter")

    await I.pressKey("Tab")
    await I.pressKey("Tab")
    await I.seeDropTargetIsOver("app.tsx", "before")

    await I.pressKey("Enter")

    await tree.seeNodes([
      "src",
      "README.md",
      "app.tsx",
      "index.ts",
      "components",
      "public",
      "favicon.ico",
      "logo.svg",
      "package.json",
      "tsconfig.json",
    ])
    await tree.seeNodeLevel({ label: "README.md", level: 2 })
    await tree.seeNodeIsFocused("README.md")
  })

  test("keyboard drag stops on a closed folder and skips its files", async () => {
    await tree.focusNode("index.ts")
    await I.pressKey("ArrowRight")
    await I.pressKey("Enter")

    await I.pressKey("ArrowDown")
    await I.seeDropTargetIsOver("components", "on")

    await I.pressKey("ArrowDown")
    await I.seeDropTargetIsOver("components", "after")

    await I.pressKey("ArrowDown")
    await I.seeDropTargetIsOver("favicon.ico", "before")
  })

  test("keyboard drag keeps its level where it fits", async () => {
    await tree.focusNode("README.md")
    await I.pressKey("ArrowRight")
    await I.pressKey("Enter")

    await I.pressKey("ArrowUp")
    await I.pressKey("ArrowUp")
    await I.seeDropTargetIsOver("public", "after")
    await I.seeDropDepth(1)

    await I.pressKey("ArrowUp")
    await I.seeDropTargetIsOver("favicon.ico", "after")
    await I.seeDropDepth(2)

    await I.pressKey("ArrowDown")
    await I.seeDropTargetIsOver("public", "after")
    await I.seeDropDepth(1)
  })

  test("arrow left and right change the level of a keyboard drag", async () => {
    await tree.focusNode("README.md")
    await I.pressKey("ArrowRight")
    await I.pressKey("Enter")
    await I.pressKey("ArrowUp")
    await I.pressKey("ArrowUp")

    await I.pressKey("ArrowRight")
    await I.seeDropDepth(2)

    await I.pressKey("ArrowLeft")
    await I.seeDropDepth(1)

    await I.pressKey("ArrowRight")
    await I.pressKey("Enter")
    await tree.seeNodeLevel({ label: "README.md", level: 2 })
    await tree.seeNodeIsFocused("README.md")
  })

  test("arrow left moves a folder's last row out", async () => {
    await tree.focusNode("logo.svg")
    await I.pressKey("ArrowRight")
    await I.pressKey("Enter")

    await I.pressKey("ArrowLeft")
    await I.seeDropTargetIsOver("public", "after")

    await I.pressKey("Enter")
    await tree.seeNodeLevel({ label: "logo.svg", level: 1 })
  })

  test("[rtl] arrow right moves a folder's last row out", async ({ controls }) => {
    await controls.select("dir", "rtl")
    await tree.focusNode("logo.svg")
    await I.pressKey("ArrowLeft")
    await I.pressKey("Enter")

    await I.pressKey("ArrowRight")
    await I.pressKey("Enter")
    await tree.seeNodeLevel({ label: "logo.svg", level: 1 })
  })

  test("keyboard drag announces the folder and level", async ({ ui }) => {
    await tree.focusNode("README.md")
    await I.pressKey("ArrowRight")
    await I.pressKey("Enter")

    await I.pressKey("ArrowUp")
    await I.pressKey("ArrowUp")
    await expect(ui.liveRegion("assertive")).toHaveText("After public, at the top level. Press Enter to drop.")

    await I.pressKey("ArrowRight")
    await expect(ui.liveRegion("assertive")).toHaveText("After logo.svg, in public, level 2. Press Enter to drop.")
  })

  test("keyboard drag scrolls to the row it reaches", async ({ page }) => {
    await page.setViewportSize({ width: 900, height: 260 })
    await tree.focusNode("app.tsx")
    await I.pressKey("ArrowRight")
    await I.pressKey("Enter")

    await I.pressKey("Shift+Tab")
    await I.pressKey("Shift+Tab")
    await I.seeDropTargetIsOver("README.md", "after")
    await expect(page.locator('[data-dnd-drop-target][data-value="readme.md"]')).toBeInViewport()
  })

  test("arrow up stops at the top of a keyboard drag", async () => {
    await tree.focusNode("app.tsx")
    await I.pressKey("ArrowRight")
    await I.pressKey("Enter")

    await I.pressKey("ArrowUp")
    await I.seeDropTargetIsOver("src", "before")

    await I.pressKey("ArrowUp")
    await I.seeDropTargetIsOver("src", "before")
  })

  test("a keyboard drag back to where it started drops nothing", async ({ ui }) => {
    await tree.focusNode("app.tsx")
    await I.pressKey("ArrowRight")
    await I.pressKey("Enter")

    await I.pressKey("ArrowDown")
    await I.seeDropTargetIsOver("index.ts", "after")

    await I.pressKey("ArrowUp")
    await expect(ui.liveRegion("assertive")).toHaveText("app.tsx is back where it started.")

    await I.pressKey("Enter")
    await I.dontSeeIsDragging()
    await tree.seeNodes([
      "src",
      "app.tsx",
      "index.ts",
      "components",
      "public",
      "favicon.ico",
      "logo.svg",
      "package.json",
      "tsconfig.json",
      "README.md",
    ])
  })

  test("a preview with the row's name follows the pointer", async () => {
    await I.pressDragHandle("app.tsx")
    await I.dontSeeDragPreview()

    await I.movePointerTo("package.json")
    await I.seeDragPreview("app.tsx")

    await I.releasePointer()
    await I.dontSeeDragPreview()
  })

  test("holding a row over a closed folder opens it", async ({ ui }) => {
    await ui.pauseClock()
    await I.pressDragHandle("package.json")
    await I.movePointerTo("components", { placement: "on" })
    await ui.advanceTime(300)
    await tree.dontSeeNodeIsExpanded("components")

    // A hand is never perfectly still
    await I.movePointerTo("components", { placement: "on", offset: { x: 1 } })
    await ui.advanceTime(300)
    await tree.seeNodeIsExpanded("components")
  })

  test("dragging across a closed folder doesn't open it", async ({ ui }) => {
    await ui.pauseClock()
    await I.pressDragHandle("package.json")
    await I.movePointerTo("components", { placement: "on" })
    await ui.advanceTime(300)

    await I.movePointerTo("index.ts")
    await ui.advanceTime(1000)
    await tree.dontSeeNodeIsExpanded("components")
  })

  test("dropping on a closed folder opens it with the row inside", async () => {
    await I.dragItemTo("README.md", "components", { placement: "on" })

    await tree.seeNodeIsExpanded("components")
    await tree.seeNodes([
      "src",
      "app.tsx",
      "index.ts",
      "components",
      "README.md",
      "button.tsx",
      "input.tsx",
      "public",
      "favicon.ico",
      "logo.svg",
      "package.json",
      "tsconfig.json",
    ])
    await tree.seeNodeLevel({ label: "README.md", level: 3 })
  })

  test("dropping right below an open folder puts the row first inside it", async () => {
    await I.dragItemTo("README.md", "public", { placement: "after" })

    await tree.seeNodes([
      "src",
      "app.tsx",
      "index.ts",
      "components",
      "public",
      "README.md",
      "favicon.ico",
      "logo.svg",
      "package.json",
      "tsconfig.json",
    ])
    await tree.seeNodeLevel({ label: "README.md", level: 2 })
  })

  test("dragging down out of an open folder drops before the next row", async () => {
    await I.dragItemTo("app.tsx", "package.json", { placement: "before", steps: 40 })

    await tree.seeNodes([
      "src",
      "index.ts",
      "components",
      "public",
      "favicon.ico",
      "logo.svg",
      "app.tsx",
      "package.json",
      "tsconfig.json",
      "README.md",
    ])
    await tree.seeNodeLevel({ label: "app.tsx", level: 1 })
  })

  test("dragging up into an open folder drops after its last file", async () => {
    await I.dragItemTo("tsconfig.json", "logo.svg", { placement: "after", steps: 40 })

    await tree.seeNodes([
      "src",
      "app.tsx",
      "index.ts",
      "components",
      "public",
      "favicon.ico",
      "logo.svg",
      "tsconfig.json",
      "package.json",
      "README.md",
    ])
    await tree.seeNodeLevel({ label: "tsconfig.json", level: 2 })
  })

  test("dragging left moves the row out of the folder", async () => {
    await I.pressDragHandle("app.tsx")

    await I.movePointerTo("logo.svg", { placement: "after" })
    await I.seeDropDepth(2)

    await I.movePointerTo("logo.svg", { placement: "after", offset: { x: -30 } })
    await I.seeDropDepth(1)

    await I.releasePointer()
    await tree.seeNodes([
      "src",
      "index.ts",
      "components",
      "public",
      "favicon.ico",
      "logo.svg",
      "app.tsx",
      "package.json",
      "tsconfig.json",
      "README.md",
    ])
    await tree.seeNodeLevel({ label: "app.tsx", level: 1 })
  })

  test("dragging right moves the row into the folder above", async () => {
    await I.pressDragHandle("README.md")

    await I.movePointerTo("package.json")
    await I.seeDropDepth(1)

    await I.movePointerTo("package.json", { offset: { x: 30 } })
    await I.seeDropDepth(2)

    await I.releasePointer()
    await tree.seeNodeLevel({ label: "README.md", level: 2 })
  })

  test("a folder's last row moves out without moving up or down", async () => {
    await I.pressDragHandle("logo.svg")

    await I.movePointerTo("logo.svg", { placement: "on" })
    await I.movePointerTo("logo.svg", { placement: "on", offset: { x: -30 } })
    await I.seeDropDepth(1)

    await I.releasePointer()
    await tree.seeNodeLevel({ label: "logo.svg", level: 1 })
  })

  test("dragging back takes effect right away after going past the last level", async () => {
    await I.pressDragHandle("README.md")

    await I.movePointerTo("package.json")
    await I.movePointerTo("package.json", { offset: { x: 150 } })
    await I.seeDropDepth(2)

    await I.movePointerTo("package.json", { offset: { x: 120 } })
    await I.seeDropDepth(1)
  })

  test("a file drops at the top level below an open folder at the end", async () => {
    await I.dragItemTo("public", "README.md", { placement: "after" })
    await I.pressDragHandle("app.tsx")

    await I.movePointerTo("logo.svg", { placement: "after" })
    await I.seeDropDepth(2)

    await I.movePointerTo("logo.svg", { placement: "after", offset: { x: -30 } })
    await I.releasePointer()

    await tree.seeNodes([
      "src",
      "index.ts",
      "components",
      "package.json",
      "tsconfig.json",
      "README.md",
      "public",
      "favicon.ico",
      "logo.svg",
      "app.tsx",
    ])
    await tree.seeNodeLevel({ label: "app.tsx", level: 1 })
  })

  test("releasing a row where it started leaves the tree alone", async () => {
    await I.pressDragHandle("index.ts")

    await I.movePointerTo("app.tsx", { placement: "after" })
    await I.releasePointer()

    await I.dontSeeIsDragging()
    await tree.seeNodeLevel({ label: "index.ts", level: 2 })
  })

  test("[rtl] dragging right moves the row out of the folder", async ({ controls }) => {
    await controls.select("dir", "rtl")
    await I.pressDragHandle("app.tsx")

    await I.movePointerTo("logo.svg", { placement: "after" })
    await I.movePointerTo("logo.svg", { placement: "after", offset: { x: 30 } })
    await I.seeDropDepth(1)

    await I.releasePointer()
    await tree.seeNodeLevel({ label: "app.tsx", level: 1 })
  })

  test("dropping on a file places the row next to it, not inside", async () => {
    await I.dragItemTo("README.md", "app.tsx", { placement: "on" })

    await tree.seeNodeLevel({ label: "README.md", level: 2 })
    await tree.seeNodeLevel({ label: "app.tsx", level: 2 })
  })

  test("a folder can't be dropped into itself", async () => {
    await I.dragItemTo("src", "components", { placement: "on" })

    await I.dontSeeIsDragging()
    await tree.seeNodeLevel({ label: "src", level: 1 })
    await tree.seeNodeLevel({ label: "components", level: 2 })
  })

  test("an emptied folder still takes files", async () => {
    await I.dragItemTo("favicon.ico", "package.json", { placement: "after" })
    await tree.seeNodeLevel({ label: "favicon.ico", level: 1 })

    await I.dragItemTo("logo.svg", "package.json", { placement: "after" })
    await tree.seeNodeLevel({ label: "logo.svg", level: 1 })

    await tree.clickNode("public")
    await tree.dontSeeNodeIsExpanded("public")

    await I.dragItemTo("logo.svg", "public", { placement: "on" })

    await tree.seeNodeIsExpanded("public")
    await tree.seeNodeLevel({ label: "logo.svg", level: 2 })
  })
})
