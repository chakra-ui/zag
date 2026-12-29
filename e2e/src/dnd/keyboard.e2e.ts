import { DndModel } from "@zag-js/testing/playwright"
import { test, expect } from "../../_test"

let I: DndModel

test.describe("dnd / keyboard", () => {
  test.beforeEach(async ({ page }) => {
    I = new DndModel({ page })
    await page.goto("/dnd/list")
  })

  test("keyboard grab → tab → drop", async () => {
    await I.focusDragHandle("Cherry")
    await I.pressKey("Enter")
    await I.pressKey("Tab") // → Apple
    await I.pressKey("Enter") // drop before Apple

    await I.seeItems(["Cherry", "Apple", "Banana", "Date", "Elderberry"])
  })

  test("keyboard grab → tab → tab → arrow → drop", async () => {
    await I.focusDragHandle("Apple")
    await I.pressKey("Enter")
    await I.pressKey("Tab") // → Banana
    await I.pressKey("Tab") // → Cherry
    await I.pressKey("ArrowDown") // before → after
    await I.pressKey("Enter") // drop after Cherry

    await I.seeItems(["Banana", "Cherry", "Apple", "Date", "Elderberry"])
  })

  test("keyboard escape cancels", async () => {
    await I.focusDragHandle("Apple")
    await I.pressKey("Enter")
    await I.pressKey("Tab")
    await I.pressKey("Escape")

    await I.dontSeeIsDragging()
    await I.seeItems(["Apple", "Banana", "Cherry", "Date", "Elderberry"])
  })

  test("drag source is skipped in tab sequence", async () => {
    await I.focusDragHandle("Cherry")
    await I.pressKey("Enter")

    await I.pressKey("Tab")
    expect((await I.grabActiveDropIndicator())?.label).toBe("Apple")
    await I.pressKey("Tab")
    expect((await I.grabActiveDropIndicator())?.label).toBe("Banana")
    await I.pressKey("Tab")
    expect((await I.grabActiveDropIndicator())?.label).toBe("Date")
    await I.pressKey("Tab")
    expect((await I.grabActiveDropIndicator())?.label).toBe("Elderberry")

    await I.pressKey("Escape")
  })
})
