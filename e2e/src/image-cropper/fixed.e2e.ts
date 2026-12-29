import { ImageCropperModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: ImageCropperModel

async function open(page: Page, url: string) {
  await page.goto(url)
  // `data-ready` is set by the running machine, so it also waits for hydration (SSR images load before it)
  await I.seeImageIsReady()
}

async function grabSelectionBox() {
  const box = await I.grabSelectionBox()
  if (!box) throw new Error("selection has no box")
  return box
}

async function seeSelectionPosition(x: number, y: number) {
  const box = await grabSelectionBox()
  expect(box.x).toBe(x)
  expect(box.y).toBe(y)
}

test.describe("image-cropper / fixedCropArea", () => {
  test.beforeEach(async ({ page }) => {
    I = new ImageCropperModel({ page })
    await open(page, "/image-cropper/fixed")
  })

  test("should prevent crop area from moving when fixed", async ({ ui }) => {
    const initialRect = await grabSelectionBox()

    await I.dragSelection({ x: 50, y: 30 })
    await ui.wait(100)

    await seeSelectionPosition(initialRect.x, initialRect.y)
  })

  test("[keyboard] should remain focusable and pan the image with arrow keys", async () => {
    await I.focusSelection()
    await I.seeSelectionIsFocused()

    const initialSelectionRect = await grabSelectionBox()

    // zoom in first so there's slack to pan in both directions regardless of image aspect ratio
    await I.pressKey("+", 3)

    const { x: initialX, y: initialY } = (await I.grabOffset())!

    await I.pressKey("ArrowRight")
    await I.pressKey("ArrowDown")

    const { x: newX, y: newY } = (await I.grabOffset())!

    expect(newX).toBe(initialX + 1)
    expect(newY).toBe(initialY + 1)

    // the crop selection itself never moves in fixed mode
    const newSelectionRect = await grabSelectionBox()
    expect(newSelectionRect.x).toBe(initialSelectionRect.x)
    expect(newSelectionRect.y).toBe(initialSelectionRect.y)
  })

  test("[keyboard] should zoom with +/- keys", async () => {
    await I.focusSelection()

    await I.pressKey("+")
    expect(await I.grabZoom()).toBeGreaterThan(1)
  })

  test("[keyboard] should not resize the crop with Alt+Arrow keys", async () => {
    const initialRect = await grabSelectionBox()

    await I.focusSelection()
    await I.pressKey("Alt+ArrowRight")

    const newRect = await grabSelectionBox()

    expect(newRect.width).toBe(initialRect.width)
    expect(newRect.height).toBe(initialRect.height)
    expect(newRect.x).toBe(initialRect.x)
    expect(newRect.y).toBe(initialRect.y)
  })
})
