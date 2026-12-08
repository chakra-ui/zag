import { DrawerModel } from "@zag-js/testing/playwright"
import type { Ui } from "../../_ui"
import { test, type Page } from "../../_test"

let I: DrawerModel

const content = (page: Page) => page.locator("[data-drawer-content]")

async function open(page: Page, ui: Ui) {
  await I.clickTrigger()
  await I.seeContent()
  await ui.waitForAnimations(content(page))
}

/** Drags the grabber 300px toward the side, which dismisses the drawer */
async function seeClosesWhenSwipedToward(page: Page, ui: Ui, offset: { x?: number; y?: number }) {
  await I.dragGrabber({ ...offset, steps: 30 })
  await ui.seeDataAttr(content(page), "state", "closed")
  await I.dontSeeContent()
}

test.describe("drawer / sides / up ltr", () => {
  test.beforeEach(async ({ page, ui, controls }) => {
    I = new DrawerModel({ page })
    await page.goto("/drawer/basic")
    await controls.select("swipeDirection", "up")
    await controls.select("dir", "ltr")
    await open(page, ui)
  })

  test("opens from the up edge and closes when swiped toward it", async ({ page, ui }) => {
    await I.seeSwipeDirection("up")
    await seeClosesWhenSwipedToward(page, ui, { y: -300 })
  })
})

test.describe("drawer / sides / start ltr", () => {
  test.beforeEach(async ({ page, ui, controls }) => {
    I = new DrawerModel({ page })
    await page.goto("/drawer/basic")
    await controls.select("swipeDirection", "start")
    await controls.select("dir", "ltr")
    await open(page, ui)
  })

  test("opens from the left edge and closes when swiped toward it", async ({ page, ui }) => {
    await I.seeSwipeDirection("left")
    await seeClosesWhenSwipedToward(page, ui, { x: -300 })
  })
})

test.describe("drawer / sides / end ltr", () => {
  test.beforeEach(async ({ page, ui, controls }) => {
    I = new DrawerModel({ page })
    await page.goto("/drawer/basic")
    await controls.select("swipeDirection", "end")
    await controls.select("dir", "ltr")
    await open(page, ui)
  })

  test("opens from the right edge and closes when swiped toward it", async ({ page, ui }) => {
    await I.seeSwipeDirection("right")
    await seeClosesWhenSwipedToward(page, ui, { x: 300 })
  })
})

test.describe("drawer / sides / start rtl", () => {
  test.beforeEach(async ({ page, ui, controls }) => {
    I = new DrawerModel({ page })
    await page.goto("/drawer/basic")
    await controls.select("swipeDirection", "start")
    await controls.select("dir", "rtl")
    await open(page, ui)
  })

  test("opens from the right edge and closes when swiped toward it", async ({ page, ui }) => {
    await I.seeSwipeDirection("right")
    await seeClosesWhenSwipedToward(page, ui, { x: 300 })
  })
})

test.describe("drawer / sides / end rtl", () => {
  test.beforeEach(async ({ page, ui, controls }) => {
    I = new DrawerModel({ page })
    await page.goto("/drawer/basic")
    await controls.select("swipeDirection", "end")
    await controls.select("dir", "rtl")
    await open(page, ui)
  })

  test("opens from the left edge and closes when swiped toward it", async ({ page, ui }) => {
    await I.seeSwipeDirection("left")
    await seeClosesWhenSwipedToward(page, ui, { x: -300 })
  })
})
