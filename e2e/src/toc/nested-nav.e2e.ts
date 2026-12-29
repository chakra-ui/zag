import { TocModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { part } from "../../_utils"
import { scrollContainer } from "./_utils"

const nav = (page: Page) => page.locator(part("toc", "nav"))

async function scrollToEnd(page: Page) {
  const container = await scrollContainer(page)
  await container.evaluate((el) => {
    el.scrollTop = el.scrollHeight
  })
}

async function seeHeadingNearTop(page: Page, id: string) {
  const container = await scrollContainer(page)
  const offset = () =>
    container.evaluate((el, id) => {
      const heading = document.getElementById(id)!
      return heading.getBoundingClientRect().top - el.getBoundingClientRect().top
    }, id)
  await expect.poll(offset).toBeLessThan(40)
}

let I: TocModel

test.describe("toc / nav inside scroll container", () => {
  test.beforeEach(async ({ page }) => {
    I = new TocModel({ page })
    await page.goto("/toc/nested-nav")
  })

  test("clicking a link scrolls all the way to its heading", async ({ page }) => {
    await I.clickLink("Usage")
    await seeHeadingNearTop(page, "usage")
  })

  test("keeps the active item visible by scrolling only the nav", async ({ page }) => {
    await scrollToEnd(page)
    await I.seeActiveItemIsInViewport()
    await expect.poll(() => nav(page).evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
  })
})
