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
})
