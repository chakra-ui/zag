import { expect, test, type Page } from "../../_test"
import { scroller, items, countItems, scrollToStart, waitForSettled } from "./_utils"

// Scrolls to the leading edge and reports how far a known item moved once the new page landed.
// A correctly anchored list keeps it where it was, so this should be ~0
function measureAnchorDrift(page: Page) {
  return page.evaluate(async (sel) => {
    const vp = document.querySelector(sel) as HTMLElement
    const items = [...document.querySelectorAll("main li")]
    if (!items.length) return null
    const probe = items[Math.floor(items.length / 2)] as HTMLElement
    const label = probe.textContent
    const scrollTopBefore = vp.scrollTop
    const topBefore = probe.getBoundingClientRect().top

    vp.scrollTop = 0
    const shiftFromScroll = scrollTopBefore - vp.scrollTop

    const countBefore = items.length
    const deadline = Date.now() + 5000
    while (document.querySelectorAll("main li").length === countBefore && Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 50))
    }
    // a visible leading-edge indicator takes space, and would be measured as content
    while (vp.getAttribute("data-state") === "loading" && Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 50))
    }
    await new Promise((r) => setTimeout(r, 300))

    const after = [...document.querySelectorAll("main li")].find((el) => el.textContent === label)
    if (!after) return null
    const observed = (after as HTMLElement).getBoundingClientRect().top - topBefore
    return Math.abs(observed - shiftFromScroll)
  }, scroller)
}

test.describe("infinite scroll / chat reverse", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/infinite-scroll/chat-reverse")
    await waitForSettled(page)
  })

  test("loads older messages when scrolling to the start edge", async ({ page }) => {
    const before = await countItems(page)
    await scrollToStart(page)
    await expect(items(page)).not.toHaveCount(before)
  })

  test("keeps the viewport anchored when messages are prepended", async ({ page }) => {
    // the whole point of edge:start: prepending must not move what you are reading
    const drift = await measureAnchorDrift(page)
    expect(drift).not.toBeNull()
    expect(drift!).toBeLessThanOrEqual(2)
  })
})
