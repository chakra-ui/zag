import { DndModel } from "@zag-js/testing/playwright"
import { test, expect } from "../../_test"

let I: DndModel

test.describe("dnd / transfer", () => {
  test.beforeEach(async ({ page }) => {
    I = new DndModel({ page })
    await page.goto("/dnd/transfer")
  })

  test("drag item between containers", async () => {
    await I.dragItemTo("Cherry", "Broccoli", { placement: "after" })
    await I.dontSeeIsDragging()

    const order = await I.grabItems()
    expect(order).toContain("Cherry")

    const cherryIdx = order.indexOf("Cherry")
    const broccoliIdx = order.indexOf("Broccoli")
    expect(cherryIdx).toBeGreaterThan(broccoliIdx)
  })

  test("moving from the end of one list to the start of the next drops at the start", async () => {
    await I.pressDragHandle("Apple")

    await I.movePointerTo("Date", { placement: "after" })
    await I.seeDropTargetIsOver("Date", "after")

    await I.movePointerTo("Asparagus")
    await I.seeDropTargetIsOver("Asparagus", "before")

    await I.releasePointer()
    await I.seeItems(["Banana", "Cherry", "Date", "Apple", "Asparagus", "Broccoli", "Carrot"])
  })
})
