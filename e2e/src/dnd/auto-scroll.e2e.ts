import { DndModel } from "@zag-js/testing/playwright"
import { test, expect, type Page } from "../../_test"
import { esc, part } from "../../_utils"

const dragHandle = (page: Page, value: string) =>
  page.locator(`${part("dnd", "drag-handle")}[data-value=${esc(value)}]`)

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
