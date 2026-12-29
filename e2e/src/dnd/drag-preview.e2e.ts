import { DndModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"
import { esc, part } from "../../_utils"

const dragHandle = (page: Page, value: string) =>
  page.locator(`${part("dnd", "drag-handle")}[data-value=${esc(value)}]`)

let I: DndModel

test.describe("dnd / drag-preview", () => {
  test.beforeEach(async ({ page }) => {
    I = new DndModel({ page })
    await page.goto("/dnd/drag-preview")
  })

  test("shows drag preview while dragging", async ({ page }) => {
    const box = await dragHandle(page, "3").boundingBox()

    await page.mouse.move(box!.x + 5, box!.y + 5)
    await page.mouse.down()

    await I.seeIsDragging()

    await page.mouse.move(box!.x + 100, box!.y + 100, { steps: 3 })
    await I.seeDragPreview("Cherry")

    await page.mouse.up()
    await I.dontSeeDragPreview()
  })
})
