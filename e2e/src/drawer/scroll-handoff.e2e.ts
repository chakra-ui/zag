import { DrawerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import type { Ui } from "../../_ui"
import { realTouchSwipe, type controls as createControls } from "../../_utils"

const content = (page: Page) => page.locator("[data-drawer-content]")
const scrollable = (page: Page) => page.getByTestId("scrollable")
const grabListScrollTop = (page: Page) => scrollable(page).evaluate((el) => el.scrollTop)

let I: DrawerModel

test.describe("drawer / scroll handoff", () => {
  test.beforeEach(async ({ page, ui }) => {
    I = new DrawerModel({ page })
    await page.goto("/drawer/basic")
    await I.clickTrigger()
    await I.seeContent()
    await ui.waitForAnimations(content(page))
  })

  test("a pull on a scrolled list scrolls it back and keeps the drawer open", async ({ page }) => {
    await scrollable(page).evaluate((el) => {
      el.scrollTop += 300
    })
    await realTouchSwipe(page, scrollable(page), "down", 120)
    expect(await grabListScrollTop(page)).toBeLessThan(300)
    await I.seeContent()
  })

  test("a pull on the list at its top closes the drawer", async ({ page, ui }) => {
    // past half the drawer, so it closes by distance however fast the release reads
    await realTouchSwipe(page, scrollable(page), "down", 420, { from: "edge" })
    await ui.seeDataAttr(content(page), "state", "closed")
    await I.dontSeeContent()
  })

  test("a push up on the list at its top scrolls it", async ({ page }) => {
    await realTouchSwipe(page, scrollable(page), "up", 200)
    expect(await grabListScrollTop(page)).toBeGreaterThan(0)
    await I.seeContent()
  })
})

interface RowOptions {
  dir: "ltr" | "rtl"
  swipeDirection: "start" | "end"
  reverse?: boolean
  listWidth?: number
  contentWidth?: number
  zoom?: number
}

interface RowFixtures {
  page: Page
  ui: Ui
  controls: ReturnType<typeof createControls>
}

/** Opens the drawer and turns its list into one horizontal scroller with a single wide child */
async function openWithRow({ page, ui, controls }: RowFixtures, options: RowOptions) {
  const { dir, swipeDirection, reverse = false, listWidth = 200, contentWidth = 1000, zoom = 1 } = options
  await controls.select("swipeDirection", swipeDirection)
  await controls.select("dir", dir)
  await I.clickTrigger()
  await I.seeContent()
  await ui.waitForAnimations(content(page))

  await scrollable(page).evaluate(
    (el, row) => {
      const child = document.createElement("div")
      Object.assign(child.style, { flex: "0 0 auto", width: `${row.contentWidth}px`, height: "120px" })
      el.replaceChildren(child)
      Object.assign(el.style, {
        display: "flex",
        flexDirection: row.reverse ? "row-reverse" : "row",
        direction: row.dir,
        overflowX: "auto",
        overflowY: "hidden",
        width: `${row.listWidth}px`,
        zoom: String(row.zoom),
      })
    },
    { dir, reverse, listWidth, contentWidth, zoom },
  )
}

const setScrollLeft = (page: Page, left: number) =>
  scrollable(page).evaluate((el, value) => {
    el.scrollLeft = value
  }, left)

const grabScrollLeft = (page: Page) => scrollable(page).evaluate((el) => el.scrollLeft)

test.describe("drawer / scroll handoff / horizontal", () => {
  test.beforeEach(async ({ page }) => {
    I = new DrawerModel({ page })
    await page.goto("/drawer/basic")
  })

  test("RTL: a swipe mid-scroll scrolls the list and keeps the drawer open", async ({ page, ui, controls }) => {
    await openWithRow({ page, ui, controls }, { dir: "rtl", swipeDirection: "start" })
    await setScrollLeft(page, -400)

    await realTouchSwipe(page, scrollable(page), "right", 130, { from: "edge" })
    await I.seeContent()
    expect(await grabScrollLeft(page)).toBeLessThan(-400)
  })

  test("RTL: a swipe at the left edge of fractional content closes the drawer", async ({ page, ui, controls }) => {
    // The range rounds up to 800, but the browser stops at -799
    await openWithRow({ page, ui, controls }, { dir: "rtl", swipeDirection: "start", contentWidth: 999.5 })
    await setScrollLeft(page, -1e6)

    await realTouchSwipe(page, scrollable(page), "right", 270, { from: "edge" })
    await I.dontSeeContent()
  })

  test("RTL reversed row: a swipe mid-scroll scrolls the list, where offsets are positive", async ({
    page,
    ui,
    controls,
  }) => {
    await openWithRow({ page, ui, controls }, { dir: "rtl", swipeDirection: "start", reverse: true })
    await setScrollLeft(page, 400)

    await realTouchSwipe(page, scrollable(page), "right", 130, { from: "edge" })
    await I.seeContent()
    expect(await grabScrollLeft(page)).toBeLessThan(400)
  })

  test("RTL reversed row: a swipe at the left edge closes the drawer", async ({ page, ui, controls }) => {
    await openWithRow({ page, ui, controls }, { dir: "rtl", swipeDirection: "start", reverse: true })
    await setScrollLeft(page, 0)

    await realTouchSwipe(page, scrollable(page), "right", 270, { from: "edge" })
    await I.dontSeeContent()
  })

  test("LTR reversed row: a swipe mid-scroll scrolls the list, where offsets are negative", async ({
    page,
    ui,
    controls,
  }) => {
    await openWithRow({ page, ui, controls }, { dir: "ltr", swipeDirection: "start", reverse: true })
    await setScrollLeft(page, -400)

    await realTouchSwipe(page, scrollable(page), "left", 130, { from: "edge" })
    await I.seeContent()
    expect(await grabScrollLeft(page)).toBeGreaterThan(-400)
  })

  test("LTR reversed row: a swipe at the right edge closes the drawer", async ({ page, ui, controls }) => {
    await openWithRow({ page, ui, controls }, { dir: "ltr", swipeDirection: "start", reverse: true })
    await setScrollLeft(page, 0)

    await realTouchSwipe(page, scrollable(page), "left", 270, { from: "edge" })
    await I.dontSeeContent()
  })

  test("zoomed reversed row: a swipe at the fractional right edge closes the drawer", async ({
    page,
    ui,
    controls,
  }) => {
    await openWithRow(
      { page, ui, controls },
      {
        dir: "rtl",
        swipeDirection: "end",
        reverse: true,
        zoom: 1.25,
        listWidth: 200.4,
        contentWidth: 999.5,
      },
    )
    await setScrollLeft(page, 1e6)

    await realTouchSwipe(page, scrollable(page), "left", 270, { from: "edge" })
    await I.dontSeeContent()
  })
})
