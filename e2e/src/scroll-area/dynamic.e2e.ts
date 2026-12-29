import { ScrollAreaModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const scrollbar = (page: Page) => page.locator("[data-scroll-area-scrollbar][data-orientation=vertical]")

/** Records whether the scrollbar is ever marked scrolling from now on */
async function watchScrolling(page: Page) {
  await scrollbar(page).evaluate((el) => {
    const w = window as any
    w.__markedScrolling = false
    new MutationObserver(() => {
      if (el.hasAttribute("data-scrolling")) w.__markedScrolling = true
    }).observe(el, { attributes: true })
  })
}

const seeMarkedScrolling = (page: Page, value: boolean) =>
  expect.poll(() => page.evaluate(() => (window as any).__markedScrolling)).toBe(value)

let I: ScrollAreaModel

test.beforeEach(async ({ page }) => {
  I = new ScrollAreaModel({ page })
})

test.describe("content that grows", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/scroll-area/dynamic")
  })

  test("should not report overflow before the content overflows", async () => {
    await I.dontSeeOverflow()
    await I.dontSeeScrollbar()
    await I.dontSeeViewportIsFocusable()
  })

  test("should make a vertical-only area focusable", async ({ ui }) => {
    await ui.clickButton("Add rows")
    await I.seeViewportIsFocusable()
  })

  test("should scroll when wheeling over a scrollbar that appeared later", async ({ ui }) => {
    await ui.clickButton("Add rows")
    await I.wheelScrollbar(100)
    await I.seeIsScrolled()
  })

  test("should keep focus on the viewport when the scrollbar is pressed", async ({ ui }) => {
    await ui.clickButton("Add rows")
    await I.focusViewport()
    await I.clickScrollbar({ percent: 98 })
    await I.seeViewportIsFocused()
  })

  test("should mark scrolling when the user scrolls", async ({ ui }) => {
    await ui.clickButton("Add rows")
    await I.wheelViewport({ deltaY: 100 })
    await I.seeIsScrolling()
  })

  test("should not mark scrolling for a scroll made in code", async ({ page, ui }) => {
    await ui.clickButton("Add rows")
    await page.mouse.move(5, 700)
    await watchScrolling(page)
    await ui.clickButton("Scroll to bottom")
    await I.seeIsScrolled()
    await seeMarkedScrolling(page, false)
  })
})
