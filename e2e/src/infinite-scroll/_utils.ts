import type { Page } from "../../_test"

export const scroller = ".infinite-scroll .scroller"

export const items = (page: Page) => page.locator("main li, main .card")

export const countItems = (page: Page) => items(page).count()

// The element that scrolls, or `main` when the page is the scroller. Resolved by presence: a comma
// selector resolves in DOM order and would match the `main` ancestor
export async function scrollEl(page: Page) {
  const el = page.locator(scroller)
  return (await el.count()) ? el.first() : page.locator("main")
}

export async function scrollToEnd(page: Page) {
  const el = await scrollEl(page)
  await el.evaluate((node) => {
    node.scrollTop = node.scrollHeight
    node.scrollLeft = node.scrollWidth
  })
}

export async function scrollToStart(page: Page) {
  const el = await scrollEl(page)
  await el.evaluate((node) => {
    node.scrollTop = 0
    node.scrollLeft = 0
  })
}

// Waits for the first page, then until the list stops growing, so assertions don't race an in-flight load.
// Waiting for an item first matters: polling alone "settles" at zero
export async function waitForSettled(page: Page) {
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

// Crosses the sentinel repeatedly and reports whether the list grew as a result
export async function hammerSentinel(page: Page, times: number) {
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
