import { ToastModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: ToastModel

function clickExact(page: Page, name: string) {
  return page.getByRole("button", { name, exact: true }).click()
}

function content(page: Page, index: number) {
  return page.locator("[data-toast-content]").nth(index)
}

// Hovering waits for the toast to stop moving; left of center keeps the press off the close button
async function pointAtToast(page: Page) {
  const toast = page.locator("[data-toast-root]").first()
  const size = await toast.evaluate((el) => ({
    width: (el as HTMLElement).offsetWidth,
    height: (el as HTMLElement).offsetHeight,
  }))
  const position = { x: size.width * 0.3, y: size.height / 2 }
  await toast.hover({ position })
  const box = await toast.boundingBox()
  if (!box) throw new Error("toast is not visible")
  return { x: box.x + position.x, y: box.y + position.y }
}

/** Presses on the toast and drags without releasing */
async function pressAndDrag(page: Page, delta: { x: number }) {
  const start = await pointAtToast(page)
  await page.mouse.move(start.x, start.y)
  await page.mouse.down()
  await page.mouse.move(start.x + delta.x, start.y, { steps: 10 })
  return start
}

/** Drags, then pulls the pointer back along x before releasing */
async function swipeAndPullBack(page: Page, delta: { x: number }, back: number) {
  const start = await pressAndDrag(page, delta)
  await page.mouse.move(start.x + delta.x - back, start.y, { steps: 5 })
  await page.mouse.up()
}

/** Drags and holds still before the release, which takes the speed out of it, so it isn't a flick */
async function swipeSlowly(page: Page, delta: { x: number }, hold: number) {
  await pressAndDrag(page, delta)
  await page.waitForTimeout(hold)
  await page.mouse.up()
}

// A small horizontal start locks the axis before the pointer turns vertical
async function swipeTurning(page: Page, delta: { x: number; y: number }) {
  const point = await pointAtToast(page)
  await page.mouse.move(point.x, point.y)
  await page.mouse.down()
  await page.mouse.move(point.x + 8, point.y + 1, { steps: 2 })
  await page.mouse.move(point.x + delta.x, point.y + delta.y, { steps: 10 })
  await page.mouse.up()
}

async function pressAndDragWithButton(page: Page, button: "right" | "middle", delta: { x: number }) {
  const point = await pointAtToast(page)
  await page.mouse.move(point.x, point.y)
  await page.mouse.down({ button })
  await page.mouse.move(point.x + delta.x, point.y, { steps: 10 })
  await page.mouse.up({ button })
}

function ignoreSwipeOnTitle(page: Page) {
  return page
    .locator("[data-toast-title]")
    .first()
    .evaluate((el) => el.setAttribute("data-swipe-ignore", ""))
}

async function swipeFromTitle(page: Page, delta: { x: number }) {
  const title = page.locator("[data-toast-title]").first()
  await title.hover({ position: { x: 4, y: 4 } })
  const box = await title.boundingBox()
  if (!box) throw new Error("title is not visible")
  await page.mouse.move(box.x + 4, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + 4 + delta.x, box.y + box.height / 2, { steps: 10 })
  await page.mouse.up()
}

test.describe("toast / content", () => {
  test.beforeEach(async ({ page }) => {
    // The page renders an idle group with the same placement first
    I = new ToastModel({ locator: page.locator("[data-toast-group]:has([data-toast-root])") })
    await page.goto("/toast/overlap")
  })

  test("marks the content of toasts behind the frontmost one", async ({ page }) => {
    await clickExact(page, "Show toast")
    await clickExact(page, "Show toast")
    await expect(content(page, 0)).toHaveAttribute("data-first", "")
    await expect(content(page, 1)).toHaveAttribute("data-sibling", "")
    await expect(content(page, 1)).toHaveAttribute("data-overlap", "")
  })

  test("reflects the expanded stack on the content", async ({ page }) => {
    await clickExact(page, "Show toast")
    await clickExact(page, "Show toast")
    await I.hoverToast()
    await expect(content(page, 1)).toHaveAttribute("data-stack", "")
  })
})

// Default directions for a bottom-end toaster: down and right
test.describe("toast / swipe / default directions", () => {
  test.beforeEach(async ({ page }) => {
    I = new ToastModel({ page })
    await page.goto("/toast/swipe")
    await clickExact(page, "Default")
    await I.seeNumberOfToasts(1)
  })

  test("swiping right past the threshold dismisses the toast", async () => {
    await I.dragToast({ x: 80 })
    await I.seeSwipeDirection("right")
    await I.seeNumberOfToasts(0)
  })

  test("swiping down past the threshold dismisses the toast", async () => {
    await I.dragToast({ y: 80 })
    await I.seeSwipeDirection("down")
    await I.seeNumberOfToasts(0)
  })

  test("a slow swipe below the threshold snaps back", async ({ page }) => {
    await swipeSlowly(page, { x: 25 }, 150)
    await I.seeToastIsAtRest()
  })

  test("a quick flick below the threshold dismisses", async () => {
    // Two quick steps, so the release is fast enough to count as a flick
    await I.dragToast({ x: 25 }, { steps: 2 })
    await I.seeNumberOfToasts(0)
  })

  test("swiping in a direction that can't dismiss is damped and snaps back", async ({ page }) => {
    await pressAndDrag(page, { x: -100 })
    const offset = await I.grabSwipeOffset()
    expect(offset.x).toBeLessThan(0)
    expect(offset.x).toBeGreaterThan(-15)
    await page.mouse.up()
    await I.seeToastIsAtRest()
  })

  test("pulling back from the furthest point cancels the dismiss", async ({ page }) => {
    await swipeAndPullBack(page, { x: 100 }, 30)
    await I.seeToastIsAtRest()
  })

  test("marks the toast as swiping only while dragging", async ({ page }) => {
    await pressAndDrag(page, { x: 25 })
    await I.seeToastIsSwiping()
    await I.seeSwipeDirection("right")
    await page.mouse.up()
    await I.dontSeeToastIsSwiping()
  })

  test("resets after a far drag released outside the toast", async ({ page }) => {
    await I.dragToast({ x: -2000 })
    await I.seeToastIsAtRest()

    await I.dragToast({ x: 80 })
    await I.seeNumberOfToasts(0)
    await expect(page.locator("[data-toast-root]")).toHaveCount(0)
  })

  test("does not swipe with a non-primary button", async ({ page }) => {
    await pressAndDragWithButton(page, "middle", { x: 80 })
    await I.seeToastIsAtRest()
  })

  test("does not swipe from elements with data-swipe-ignore", async ({ page }) => {
    await ignoreSwipeOnTitle(page)
    await swipeFromTitle(page, { x: 80 })
    await I.seeToastIsAtRest()
  })

  test("the close button still dismisses with a click", async () => {
    await I.clickCloseTrigger({ force: true })
    await I.seeNumberOfToasts(0)
  })

  test("pauses the toast while swiping", async ({ page }) => {
    await pressAndDrag(page, { x: 25 })
    await I.seeToastsArePaused()
    await page.mouse.up()
  })
})

test.describe("toast / swipe / custom directions", () => {
  test.beforeEach(async ({ page }) => {
    I = new ToastModel({ page })
    await page.goto("/toast/swipe")
  })

  test("only dismisses in the given direction", async ({ page }) => {
    await clickExact(page, "Right")
    await I.dragToast({ y: 80 })
    await I.seeToastIsAtRest()

    await I.dragToast({ x: 80 })
    await I.seeNumberOfToasts(0)
  })

  test("up and right: swiping up dismisses", async ({ page }) => {
    await clickExact(page, "Up and right")
    await I.dragToast({ y: -80 })
    await I.seeSwipeDirection("up")
    await I.seeNumberOfToasts(0)
  })

  test("up and right: a sideways start locks the gesture horizontal", async ({ page }) => {
    await clickExact(page, "Up and right")
    await swipeTurning(page, { x: 10, y: -90 })
    await I.seeToastIsAtRest()
  })

  test("left and right: swiping left dismisses", async ({ page }) => {
    await clickExact(page, "Left and right")
    await I.dragToast({ x: -80 })
    await I.seeSwipeDirection("left")
    await I.seeNumberOfToasts(0)
  })

  test("left and right: pulling back still dismisses", async ({ page }) => {
    await clickExact(page, "Left and right")
    await swipeAndPullBack(page, { x: 100 }, 30)
    await I.seeNumberOfToasts(0)
  })

  test("up and down: swiping down dismisses", async ({ page }) => {
    await clickExact(page, "Up and down")
    await I.dragToast({ y: 80 })
    await I.seeSwipeDirection("down")
    await I.seeNumberOfToasts(0)
  })

  test("an empty list turns swiping off", async ({ page }) => {
    await clickExact(page, "No swipe")
    await pressAndDrag(page, { x: 100 })
    await I.dontSeeToastIsSwiping()
    await page.mouse.up()
    await I.seeNumberOfToasts(1)
  })
})
