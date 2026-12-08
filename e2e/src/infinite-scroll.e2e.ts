import { InfiniteScrollModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../_test"
import { a11y } from "../_utils"

const PAGE_SIZE = 20
const TOTAL = 100

const scroller = ".infinite-scroll .scroller"
const items = (page: Page) => page.locator("main li, main .card")
const countItems = (page: Page) => items(page).count()
const loadMoreButton = (page: Page) => page.getByRole("button", { name: /load more/i })
const autoLoadingCheckbox = (page: Page) => page.getByRole("checkbox", { name: /disable auto-loading/i })

// The element that scrolls, or `main` when the page is the scroller. Resolved by presence: a comma
// selector resolves in DOM order and would match the `main` ancestor
async function scrollEl(page: Page) {
  const el = page.locator(scroller)
  return (await el.count()) ? el.first() : page.locator("main")
}

async function scrollToEnd(page: Page) {
  const el = await scrollEl(page)
  await el.evaluate((node) => {
    node.scrollTop = node.scrollHeight
    node.scrollLeft = node.scrollWidth
  })
}

async function scrollToStart(page: Page) {
  const el = await scrollEl(page)
  await el.evaluate((node) => {
    node.scrollTop = 0
    node.scrollLeft = 0
  })
}

// Waits for the first page, then until the list stops growing, so assertions don't race an in-flight load.
// Waiting for an item first matters: polling alone "settles" at zero
async function waitForSettled(page: Page) {
  await items(page).first().waitFor({ state: "attached" })
  let previous = -1
  let stable = 0
  for (let i = 0; i < 40; i++) {
    const current = await countItems(page)
    // autofill leaves an idle gap between pages, so one stable reading is not enough
    stable = current === previous ? stable + 1 : 0
    if (stable >= 3) return current
    previous = current
    await page.waitForTimeout(300)
  }
  return previous
}

async function loadUntilComplete(page: Page, model: InfiniteScrollModel, maxScrolls = 12) {
  for (let i = 0; i < maxScrolls; i++) {
    if ((await model.grabStatus()) === "complete") return
    await scrollToEnd(page)
    await page.waitForTimeout(400)
  }
}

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

// Crosses the sentinel repeatedly and reports whether the list grew as a result
async function hammerSentinel(page: Page, times: number) {
  const before = await countItems(page)
  for (let i = 0; i < times; i++) {
    await scrollToStart(page)
    await page.waitForTimeout(60)
    await scrollToEnd(page)
    await page.waitForTimeout(60)
  }
  await page.waitForTimeout(600)
  return { before, after: await countItems(page) }
}

let I: InfiniteScrollModel

test.describe("infinite scroll", () => {
  test.beforeEach(async ({ page }) => {
    I = new InfiniteScrollModel({ page })
  })

  test.describe("basic", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto("/infinite-scroll/basic")
      await waitForSettled(page)
    })

    // The machine emits almost no aria of its own: this guards the reference markup, since
    // the scroll container (and its `tabIndex`) is the consumer's responsibility
    test("should have no accessibility violations", async ({ page }) => {
      await I.checkAccessibility()
      await a11y(page)
    })

    test("loads the first page without scrolling", async ({ page }) => {
      await expect(items(page)).toHaveCount(PAGE_SIZE)
      await I.seeStatus("idle")
    })

    test("loads exactly one page per scroll, never two", async ({ page }) => {
      // the machine tears the observer down while loading, so pages cannot overlap
      await scrollToEnd(page)
      await expect(items(page)).toHaveCount(PAGE_SIZE * 2)
      await scrollToEnd(page)
      await expect(items(page)).toHaveCount(PAGE_SIZE * 3)
      await scrollToEnd(page)
      await expect(items(page)).toHaveCount(PAGE_SIZE * 4)
    })

    test("stops at the end and reports complete", async ({ page }) => {
      await loadUntilComplete(page, I)
      await expect(items(page)).toHaveCount(TOTAL)
      await I.seeStatus("complete")
    })

    test("shows the complete indicator and hides the loading one when done", async ({ page }) => {
      await loadUntilComplete(page, I)
      await I.seeIndicator("complete")
      await I.dontSeeIndicator("loading")
    })

    test("does not keep loading once complete", async ({ page }) => {
      await loadUntilComplete(page, I)
      const { before, after } = await hammerSentinel(page, 6)
      expect(after).toBe(before)
      expect(after).toBe(TOTAL)
    })
  })

  test.describe("chat reverse / edge start", () => {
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

  test.describe("controlled loading", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto("/infinite-scroll/controlled")
      await waitForSettled(page)
    })

    test("cycles idle -> loading -> idle from the controlled prop", async ({ page }) => {
      await I.seeStatus("idle")
      await scrollToEnd(page)
      await I.seeStatus("loading")
      await I.seeStatus("idle")
    })

    test("reaches completion", async ({ page }) => {
      await loadUntilComplete(page, I)
      await I.seeStatus("complete")
    })
  })

  test.describe("manual trigger", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto("/infinite-scroll/load-more-trigger")
      await waitForSettled(page)
    })

    test("loads a page when the button is clicked", async ({ page }) => {
      const before = await countItems(page)
      await loadMoreButton(page).click()
      await expect(items(page)).toHaveCount(before + PAGE_SIZE)
    })

    test("disabled pauses auto-loading but not the manual trigger", async ({ page }) => {
      await autoLoadingCheckbox(page).click()
      const before = await countItems(page)

      const paused = await hammerSentinel(page, 3)
      expect(paused.after).toBe(before)

      await loadMoreButton(page).click()
      await expect(items(page)).toHaveCount(before + PAGE_SIZE)

      // the manual load must land back in the paused state, not re-arm the observer
      const stillPaused = await hammerSentinel(page, 3)
      expect(stillPaused.after).toBe(before + PAGE_SIZE)
    })
  })

  test.describe("horizontal", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto("/infinite-scroll/horizontal")
      await waitForSettled(page)
    })

    test("scrolls on the inline axis rather than growing to fit its content", async ({ page }) => {
      const { scrollWidth, clientWidth } = await page.locator(scroller).evaluate((el) => ({
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
      }))
      expect(scrollWidth).toBeGreaterThan(clientWidth)
    })
  })

  test.describe("window scroll", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto("/infinite-scroll/window-scroll")
      await waitForSettled(page)
    })

    test("loads when the page itself is the scroller", async ({ page }) => {
      await loadUntilComplete(page, I)
      await I.seeIndicator("complete")
    })
  })
})
