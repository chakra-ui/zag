import { DndModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"
import { esc, part } from "../../_utils"

const dragHandle = (page: Page, value: string) =>
  page.locator(`${part("dnd", "drag-handle")}[data-value=${esc(value)}]`)

const dropTarget = (page: Page, value: string) =>
  page.locator(`${part("dnd", "drop-target")}[data-value=${esc(value)}]`)

let I: DndModel

test.describe("dnd / grid", () => {
  test.beforeEach(async ({ page }) => {
    I = new DndModel({ page })
    await page.goto("/dnd/grid")
  })

  test("pointer drag reorders grid items", async ({ page }) => {
    const hb = await dragHandle(page, "1").boundingBox()
    const tb = await dropTarget(page, "5").boundingBox()

    await page.mouse.move(hb!.x + hb!.width / 2, hb!.y + hb!.height / 2)
    await page.mouse.down()

    await I.seeIsDragging()

    await page.mouse.move(tb!.x + 10, tb!.y + tb!.height / 2, { steps: 5 })
    await page.mouse.up()

    await I.dontSeeIsDragging()
    // Grid sorting moves the item into the hovered slot, so Item 1 takes Item 5's place.
    await I.seeItems(["Item 2", "Item 3", "Item 4", "Item 5", "Item 1", "Item 6", "Item 7", "Item 8", "Item 9"])
  })

  test("keyboard grid navigation: arrow down jumps rows", async () => {
    await I.focusDragHandle("Item 1")
    await I.pressKey("Enter")
    await I.pressKey("ArrowRight") // → Item 2
    await I.seeDropTargetIsOver("Item 2", "before")
    await I.pressKey("ArrowDown") // → Item 5 (jump 3 columns)
    await I.seeDropTargetIsOver("Item 5", "before")
    await I.pressKey("ArrowUp") // → Item 2 (jump back)
    await I.seeDropTargetIsOver("Item 2", "before")
    await I.pressKey("Escape")
  })
})
