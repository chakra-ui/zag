import { ScrollAreaModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const thumb = (page: Page) => page.locator("[data-scroll-area-thumb][data-orientation=vertical]")

/** Presses the vertical thumb and moves it, without releasing */
async function startThumbDrag(page: Page) {
  const box = await thumb(page).boundingBox()
  if (!box) throw new Error("no thumb")
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2, box.y + 40, { steps: 4 })
}

/** A pointermove with no button pressed, as if the release happened outside the window */
async function moveWithoutButton(page: Page) {
  await page.evaluate(() => {
    document.dispatchEvent(
      new PointerEvent("pointermove", {
        pointerType: "mouse",
        pointerId: 1,
        buttons: 0,
        clientX: 300,
        clientY: 300,
        bubbles: true,
      }),
    )
  })
}

async function scrollLeft() {
  return (await I.grabScrollPosition())?.left ?? 0
}

let I: ScrollAreaModel

test.beforeEach(async ({ page }) => {
  I = new ScrollAreaModel({ page })
})

test.describe("thumb", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/scroll-area/basic")
  })

  test("should scroll horizontally when the thumb is dragged", async () => {
    await I.dragThumb({ x: 60 }, { orientation: "horizontal" })
    await expect.poll(scrollLeft).toBeGreaterThan(0)
  })

  test("should scroll horizontally in right-to-left layouts", async ({ controls }) => {
    await controls.select("dir", "rtl")
    await I.dragThumb({ x: -60 }, { orientation: "horizontal" })
    await expect.poll(scrollLeft).toBeLessThan(0)
  })

  test("should scroll from the start when wheeling over the scrollbar in right-to-left layouts", async ({
    page,
    controls,
  }) => {
    await controls.select("dir", "rtl")
    await page.locator("[data-scroll-area-thumb][data-orientation=horizontal]").hover()

    await page.mouse.wheel(-60, 0)
    await expect.poll(scrollLeft).toBe(-60)

    await page.mouse.wheel(60, 0)
    await expect.poll(scrollLeft).toBe(0)
  })

  test("should end the drag when the release was missed", async ({ page }) => {
    await startThumbDrag(page)
    await I.seeThumbIsDragging()

    await moveWithoutButton(page)
    await I.dontSeeThumbIsDragging()
  })
})
