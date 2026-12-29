import { ScrollAreaModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const scrollbar = (page: Page) => page.locator("[data-scroll-area-scrollbar][data-orientation=vertical]")

/** Wheels over the vertical scrollbar and returns whether the wheel event was prevented */
async function wheelOverScrollbar(page: Page, deltaY: number, opts: { ctrl?: boolean } = {}) {
  await page.evaluate(() => {
    const w = window as any
    w.__wheelPrevented = null
    document.addEventListener("wheel", (e) => (w.__wheelPrevented = e.defaultPrevented), { once: true })
  })
  const box = await scrollbar(page).boundingBox()
  if (!box) throw new Error("no scrollbar")
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  if (opts.ctrl) await page.keyboard.down("Control")
  await page.mouse.wheel(0, deltaY)
  if (opts.ctrl) await page.keyboard.up("Control")
  await expect.poll(() => page.evaluate(() => (window as any).__wheelPrevented)).not.toBeNull()
  return page.evaluate(() => (window as any).__wheelPrevented as boolean)
}

async function scrollTop() {
  return (await I.grabScrollPosition())?.top ?? 0
}

let I: ScrollAreaModel

test.beforeEach(async ({ page }) => {
  I = new ScrollAreaModel({ page })
})

test.describe("wheel over the scrollbar", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/scroll-area/basic")
  })

  test("should scroll the viewport and keep the page still", async ({ page }) => {
    expect(await wheelOverScrollbar(page, 100)).toBe(true)
    await I.seeIsScrolled()
  })

  test("should let the page scroll once the viewport is at its edge", async ({ page }) => {
    expect(await wheelOverScrollbar(page, -100)).toBe(false)
    expect(await scrollTop()).toBe(0)
  })

  test("should leave a pinch-zoom gesture alone", async ({ page }) => {
    expect(await wheelOverScrollbar(page, 100, { ctrl: true })).toBe(false)
    expect(await scrollTop()).toBe(0)
  })
})
