import { test as baseTest } from "@playwright/test"
import { CarouselModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../_test"
import { part } from "../_utils"

let I: CarouselModel

const itemGroup = (page: Page) => page.locator(part("carousel", "item-group"))

/** Waits until the track holds still for a few frames */
async function waitForScrollSettle(page: Page) {
  await itemGroup(page).evaluate(
    (el) =>
      new Promise<void>((resolve) => {
        let last = NaN
        let still = 0
        const tick = () => {
          still = el.scrollLeft === last ? still + 1 : 0
          last = el.scrollLeft
          if (still >= 5) resolve()
          else requestAnimationFrame(tick)
        }
        tick()
      }),
  )
}

/** Records the scroll position on every frame until `stop` resolves */
async function recordScroll(page: Page) {
  await itemGroup(page).evaluate((el) => {
    const w = window as any
    w.__scroll = []
    const tick = () => {
      w.__scroll.push(el.scrollLeft)
      w.__scrollFrame = requestAnimationFrame(tick)
    }
    tick()
  })
}

/** Whether the track only moved one way, ignoring the jump of one lap from a copy to its slide */
async function grabMovedOneWay(page: Page, direction: 1 | -1) {
  return itemGroup(page).evaluate((el, dir) => {
    const w = window as any
    cancelAnimationFrame(w.__scrollFrame)
    const frames: number[] = w.__scroll
    const first = el.querySelector<HTMLElement>("[data-carousel-item]:not([data-clone])")!
    const copies = el.querySelectorAll<HTMLElement>(`[data-clone][data-index="0"]`)
    const lap = Math.abs(copies[copies.length - 1].offsetLeft - first.offsetLeft)
    return frames.every((value, i) => {
      if (i === 0) return true
      const step = (value - frames[i - 1]) * dir
      return step >= -1 || Math.abs(Math.abs(step) - lap) < lap / 2
    })
  }, direction)
}

test.describe("carousel / loop", () => {
  test.beforeEach(async ({ page }) => {
    I = new CarouselModel({ page })
    await page.goto("/carousel/loop")
    await I.seeIndicatorIsCurrent(0)
  })

  test("previous on the first page moves back to the last page", async () => {
    await I.clickPreviousTrigger()
    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsInView(4)
  })

  test("next on the last page moves on to the first page", async ({ page }) => {
    await I.clickIndicator(2)
    await waitForScrollSettle(page)

    await recordScroll(page)
    await I.clickNextTrigger()
    await I.seeIndicatorIsCurrent(0)
    await I.seeItemIsInView(0)
    expect(await grabMovedOneWay(page, 1)).toBe(true)
  })

  test("fast next clicks keep moving forward", async ({ page }) => {
    await recordScroll(page)
    await I.clickNextTrigger()
    await I.clickNextTrigger()
    await I.clickNextTrigger()
    await I.clickNextTrigger()
    await I.clickNextTrigger()
    await I.clickNextTrigger()
    await I.clickNextTrigger()

    await I.seeIndicatorIsCurrent(1)
    await I.seeItemIsInView(2)
    expect(await grabMovedOneWay(page, 1)).toBe(true)
  })

  test("fast previous clicks keep moving back", async ({ page }) => {
    await recordScroll(page)
    await I.clickPreviousTrigger()
    await I.clickPreviousTrigger()
    await I.clickPreviousTrigger()
    await I.clickPreviousTrigger()

    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsInView(4)
    expect(await grabMovedOneWay(page, -1)).toBe(true)
  })

  test("dragging past the last page moves on to the first page", async ({ page }) => {
    await I.clickIndicator(2)
    await waitForScrollSettle(page)

    await I.dragItemGroup({ x: -300, y: 0 })
    await I.seeIndicatorIsCurrent(0)
    await I.seeItemIsInView(0)
  })

  test("dragging back past the first page moves to the last page", async () => {
    await I.dragItemGroup({ x: 300, y: 0 })
    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsInView(4)
  })

  test("an indicator moves straight to its page", async ({ page }) => {
    await I.clickIndicator(2)
    await waitForScrollSettle(page)

    await recordScroll(page)
    await I.clickIndicator(0)
    await I.seeIndicatorIsCurrent(0)
    expect(await grabMovedOneWay(page, -1)).toBe(true)
  })

  test("copies stay out of ids, the tab order and screen readers", async ({ page }) => {
    const copies = page.locator(`${part("carousel", "item")}[data-clone]`)
    await expect(copies).toHaveCount(8)
    await expect(copies.and(page.locator("[id]"))).toHaveCount(0)
    await expect(copies.and(page.locator(":not([aria-hidden=true])"))).toHaveCount(0)
  })
})

// The shared fixture waits for the example to hydrate, which needs scripts
baseTest.describe("carousel / loop / server html", () => {
  baseTest.use({ javaScriptEnabled: false })
  baseTest.skip(["solid", "preact"].includes(process.env.FRAMEWORK ?? ""), "rendered on the client only")

  baseTest("starts on the first slides, with copies added only once mounted", async ({ page }) => {
    await page.goto("/carousel/loop")
    await expect(page.locator(`${part("carousel", "item")}[data-clone]`)).toHaveCount(0)
    await expect(page.locator(`${part("carousel", "item")}[data-index="0"]`)).toBeInViewport({ ratio: 0.9 })
  })
})
