import { DndModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"
import { esc, part } from "../../_utils"

const dragHandle = (page: Page, value: string) =>
  page.locator(`${part("dnd", "drag-handle")}[data-value=${esc(value)}]`)

let I: DndModel

test.describe("dnd / list", () => {
  test.beforeEach(async ({ page }) => {
    I = new DndModel({ page })
    await page.goto("/dnd/list")
  })

  test("pointer drag reorders items", async () => {
    await I.seeItems(["Apple", "Banana", "Cherry", "Date", "Elderberry"])
    await I.dragItemTo("Cherry", "Apple", { placement: "before" })
    await I.dontSeeIsDragging()
    await I.seeItems(["Cherry", "Apple", "Banana", "Date", "Elderberry"])
  })

  test("pointer drag after last item", async () => {
    await I.dragItemTo("Apple", "Elderberry", { placement: "after" })
    await I.dontSeeIsDragging()
    await I.seeItems(["Banana", "Cherry", "Date", "Elderberry", "Apple"])
  })

  test("escape cancels pointer drag", async ({ page }) => {
    const box = await dragHandle(page, "1").boundingBox()

    await page.mouse.move(box!.x + 5, box!.y + 5)
    await page.mouse.down()

    await I.seeIsDragging()

    await page.mouse.move(box!.x + 50, box!.y + 80, { steps: 3 })
    await I.seeIsDragging()
    await I.pressKey("Escape")

    await I.dontSeeIsDragging()
    await I.seeItems(["Apple", "Banana", "Cherry", "Date", "Elderberry"])
  })
})
