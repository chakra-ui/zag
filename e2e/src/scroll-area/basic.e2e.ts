import { ScrollAreaModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const viewport = (page: Page) => page.locator("[data-scroll-area-viewport]")

const thumb = (page: Page) => page.locator("[data-scroll-area-thumb][data-orientation=vertical]")

/** Presses the vertical thumb and moves it, without releasing */
async function startThumbDrag(page: Page) {
  const box = await thumb(page).boundingBox()
  if (!box) throw new Error("no thumb")
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2, box.y + 40, { steps: 4 })
}

const seeScrollSnap = (page: Page, value: string) =>
  expect.poll(() => viewport(page).evaluate((el) => el.style.scrollSnapType)).toBe(value)

let I: ScrollAreaModel

test.beforeEach(async ({ page }) => {
  I = new ScrollAreaModel({ page })
})

test("dragging the vertical thumb only marks the vertical axis", async ({ page }) => {
  await page.goto("/scroll-area/basic")
  await startThumbDrag(page)

  await I.seeThumbIsDragging()
  await I.dontSeeThumbIsDragging({ orientation: "horizontal" })
})

test("should hide the scrollbars from assistive technology", async ({ page }) => {
  await page.goto("/scroll-area/basic")
  await I.seeScrollbarsAreHidden()
})

test("should turn off scroll snapping while the thumb is dragged", async ({ page }) => {
  await page.goto("/scroll-area/basic")
  await viewport(page).evaluate((el) => (el.style.scrollSnapType = "y mandatory"))

  await startThumbDrag(page)
  await seeScrollSnap(page, "none")

  await page.mouse.up()
  await seeScrollSnap(page, "y mandatory")
})
