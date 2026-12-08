import { DndModel } from "@zag-js/testing/playwright"
import { test, expect, type Page } from "../_test"
import { esc, part } from "../_utils"

const dragHandle = (page: Page, value: string) =>
  page.locator(`${part("dnd", "drag-handle")}[data-value=${esc(value)}]`)
const dropTarget = (page: Page, value: string) =>
  page.locator(`${part("dnd", "drop-target")}[data-value=${esc(value)}]`)

// The auto-scroll example's scrolling list, a direct child of the root
const scrollContainer = (page: Page) =>
  page.evaluate(() => {
    const root = document.querySelector("[data-dnd-root]")
    if (!root) return null
    for (const child of root.children) {
      if (child instanceof HTMLElement && /(auto|scroll)/.test(getComputedStyle(child).overflowY)) {
        const r = child.getBoundingClientRect()
        return { scrollTop: child.scrollTop, x: r.x, y: r.y, width: r.width, height: r.height }
      }
    }
    return null
  })

const scrollTop = async (page: Page) => (await scrollContainer(page))?.scrollTop ?? 0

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

test.describe("dnd / auto-scroll", () => {
  test.beforeEach(async ({ page }) => {
    I = new DndModel({ page })
    await page.goto("/dnd/auto-scroll")
  })

  test("auto-scrolls when dragging near container edge", async ({ page }) => {
    expect(await scrollTop(page)).toBe(0)

    const hb = await dragHandle(page, "1").boundingBox()
    const containerBox = await scrollContainer(page)

    await page.mouse.move(hb!.x + 5, hb!.y + 5)
    await page.mouse.down()

    await I.seeIsDragging()

    // Move to bottom edge to trigger auto-scroll
    await page.mouse.move(containerBox!.x + containerBox!.width / 2, containerBox!.y + containerBox!.height - 5, {
      steps: 5,
    })

    // Wait for scroll to happen
    await expect.poll(() => scrollTop(page), { timeout: 3000 }).toBeGreaterThan(50)

    await page.mouse.up()
  })
})
