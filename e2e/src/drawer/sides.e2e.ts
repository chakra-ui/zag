import { DrawerModel } from "@zag-js/testing/playwright"
import type { Ui } from "../../_ui"
import { test, type Page } from "../../_test"
import { mouseSwipe } from "../../_utils"

let I: DrawerModel

const content = (page: Page) => page.locator("[data-drawer-content]")

async function open(page: Page, ui: Ui) {
  await I.clickTrigger()
  await I.seeContent()
  await ui.waitForAnimations(content(page))
}

/** Changes the side while the drawer is open. Forced, since a modal drawer makes the controls inert */
async function changeSide(page: Page, ui: Ui, side: "up" | "end") {
  await page.getByTestId("swipeDirection").selectOption(side, { force: true })
  await I.seeSwipeDirection(side === "end" ? "right" : "up")
  await ui.waitForAnimations(content(page))
}

/** Drags the grabber toward the side. Pass more than half the drawer's size, so closing doesn't rely on speed */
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
    await seeClosesWhenSwipedToward(page, ui, { y: -400 })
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

test.describe("drawer / sides / changed while open", () => {
  test.beforeEach(async ({ page, ui }) => {
    I = new DrawerModel({ page })
    await page.goto("/drawer/basic")
    // The same box on every side, so changing sides doesn't resize it
    await page.addStyleTag({
      content: "[data-drawer-content] { width: 600px !important; height: 300px !important; }",
    })
    await open(page, ui)
  })

  test("closes when swiped toward the new side", async ({ page, ui }) => {
    await changeSide(page, ui, "up")
    await seeClosesWhenSwipedToward(page, ui, { y: -300 })
  })

  test("stays open when dragged less than halfway toward the new side", async ({ page, ui }) => {
    await changeSide(page, ui, "end")

    await mouseSwipe(page, page.locator("[data-drawer-grabber]"), "right", 200, 500, false)
    // Hold still, so the release has no velocity
    await page.waitForTimeout(200)
    await page.mouse.up()

    await ui.waitForAnimations(content(page))
    await ui.seeDataAttr(content(page), "state", "open")
  })
})
