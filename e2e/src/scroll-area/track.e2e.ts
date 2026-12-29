import { ScrollAreaModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const scrollbar = (page: Page) => page.locator("[data-scroll-area-scrollbar][data-orientation=vertical]")

/** Presses the vertical track at a fraction of its height with the right button */
async function rightClickTrackAt(page: Page, fraction: number) {
  const box = await scrollbar(page).boundingBox()
  if (!box) throw new Error("no scrollbar")
  await page.mouse.move(box.x + box.width / 2, box.y + box.height * fraction)
  await page.mouse.down({ button: "right" })
  await page.mouse.up({ button: "right" })
}

async function scrollTop() {
  return (await I.grabScrollPosition())?.top ?? 0
}

let I: ScrollAreaModel

test.beforeEach(async ({ page }) => {
  I = new ScrollAreaModel({ page })
})

test.describe("track", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/scroll-area/basic")
  })

  test("should jump to where the track is pressed", async () => {
    await I.clickScrollbar({ percent: 80 })
    const max = (await I.grabScrollPosition())?.maxTop ?? 0
    await expect.poll(scrollTop).toBeGreaterThan(max * 0.6)

    await I.clickScrollbar({ percent: 5 })
    await expect.poll(scrollTop).toBeLessThan(max * 0.2)
  })

  test("should ignore a press with another mouse button", async ({ page }) => {
    await rightClickTrackAt(page, 0.8)
    expect(await scrollTop()).toBe(0)
  })

  test("should mark scrolling when the track is pressed", async () => {
    await I.clickScrollbar({ percent: 80 })
    await I.seeIsScrolling()
  })
})
