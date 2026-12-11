import { DialogModel } from "@zag-js/testing/playwright"
import { ScrollLockModel } from "../../models/scroll-lock.model"
import { expect, test, type Page } from "../../_test"

/** App-shell layout: the page scrolls inside an element, not the document */
async function addPageScroller(page: Page) {
  await page.locator("main").evaluate((main) => {
    const scroller = document.createElement("div")
    scroller.setAttribute("data-page-scroller", "")
    scroller.style.cssText = "height: 300px; width: 300px; overflow: auto; flex-shrink: 0"
    scroller.innerHTML = '<div style="height: 3000px"></div>'
    // first, so a tall page can't push it out of view
    main.prepend(scroller)
  })
}

const pageScroller = (page: Page) => page.locator("[data-page-scroller]")

async function wheelOverPage(page: Page) {
  const box = await pageScroller(page).boundingBox()
  await page.mouse.move(box!.x + 40, box!.y + box!.height - 40)
  await page.mouse.wheel(0, 300)
}

const pageScrollTop = (page: Page) => pageScroller(page).evaluate((el) => el.scrollTop)

const resetPageScroll = (page: Page) => pageScroller(page).evaluate((el) => (el.scrollTop = 0))

let dialog: DialogModel
let lock: ScrollLockModel

test.describe("scroll lock", () => {
  test.beforeEach(async ({ page }) => {
    dialog = new DialogModel({ page })
    lock = new ScrollLockModel({ page })
  })

  test.describe("scroll container targeting", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto("/scroll-lock/html-scroller")
    })

    test("locks <html> instead of <body> when html establishes the scroll container", async () => {
      await dialog.clickTrigger()
      await lock.seeIsLocked() // the data-scroll-lock marker is always on body

      await lock.seeHtmlIsLocked()
      await lock.dontSeeBodyIsLocked()
    })

    test("locks immediately when an external <body> lock cannot affect the page", async ({ page }) => {
      // html owns the viewport scroll here; an overflow:hidden on body alone doesn't actually
      // lock anything and must not prevent zag from locking the real scroller.
      await page.evaluate(() => (document.body.style.overflowY = "hidden"))

      await dialog.clickTrigger()
      await lock.seeIsLocked()

      await lock.seeHtmlIsLocked()

      await dialog.clickCloseTrigger()
      await lock.dontSeeIsLocked()
    })
  })
})

test.describe("scroll lock / app shell", () => {
  test.beforeEach(async ({ page }) => {
    dialog = new DialogModel({ page })
    lock = new ScrollLockModel({ page })
    await page.goto("/dialog/basic")
    await addPageScroller(page)
  })

  test("a modal dialog stops the inner page scroller from scrolling", async ({ page }) => {
    await wheelOverPage(page)
    await expect.poll(() => pageScrollTop(page)).toBeGreaterThan(0)
    await resetPageScroll(page)

    await dialog.clickTrigger()
    await lock.seeIsLocked()
    await wheelOverPage(page)
    await page.waitForTimeout(150)
    expect(await pageScrollTop(page)).toBe(0)
  })
})
