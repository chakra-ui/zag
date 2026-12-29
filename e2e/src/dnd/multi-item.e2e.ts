import { DndModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: DndModel

test.describe("dnd / multi-item", () => {
  test.beforeEach(async ({ page }) => {
    I = new DndModel({ page })
    await page.goto("/dnd/multi-item")
  })

  test("multi-item drag moves all selected items", async () => {
    await I.clickItem("Banana")
    await I.clickItem("Cherry")
    await I.clickItem("Date")

    await I.dragItemTo("Cherry", "Fig", { placement: "after" })
    await I.dontSeeIsDragging()

    await I.seeItems(["Apple", "Elderberry", "Fig", "Banana", "Cherry", "Date"])
  })
})
