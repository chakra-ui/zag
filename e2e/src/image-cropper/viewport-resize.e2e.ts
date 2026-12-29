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

async function grabViewportBox() {
  const box = await I.grabViewportBox()
  if (!box) throw new Error("viewport has no box")
  return box
}

async function resizeViewport(page: Page, width: number, height: number) {
  await page.locator("[data-image-cropper-viewport]").evaluate(
    (el, { width, height }) => {
      ;(el as HTMLElement).style.width = `${width}px`
      ;(el as HTMLElement).style.height = `${height}px`
    },
    { width, height },
  )
  await page.waitForTimeout(100)
}

async function grabViewportSize() {
  const { width, height } = await grabViewportBox()
  return { width, height }
}

test.describe("image-cropper / viewport resize", () => {
  test.beforeEach(async ({ page }) => {
    I = new ImageCropperModel({ page })
    await open(page, "/image-cropper/basic")
  })

  test("[viewport] should scale crop proportionally when viewport shrinks", async ({ page }) => {
    const { width: initialWidth, height: initialHeight } = await grabViewportSize()
    const initialCrop = await grabSelectionBox()

    const initialWidthRatio = initialCrop.width / initialWidth
    const initialHeightRatio = initialCrop.height / initialHeight

    const newWidth = Math.floor(initialWidth * 0.8)
    const newHeight = Math.floor(initialHeight * 0.8)
    await resizeViewport(page, newWidth, newHeight)

    const newViewport = await grabViewportSize()
    const newCrop = await grabSelectionBox()

    expect(newViewport.width).toBe(newWidth)
    expect(newViewport.height).toBe(newHeight)

    const newWidthRatio = newCrop.width / newViewport.width
    const newHeightRatio = newCrop.height / newViewport.height

    expect(newWidthRatio).toBe(initialWidthRatio)
    expect(newHeightRatio).toBe(initialHeightRatio)
  })

  test("[viewport] should scale crop proportionally when viewport grows", async ({ page }) => {
    const { width: initialWidth, height: initialHeight } = await grabViewportSize()
    const initialCrop = await grabSelectionBox()

    const initialWidthRatio = initialCrop.width / initialWidth
    const initialHeightRatio = initialCrop.height / initialHeight

    const newWidth = Math.floor(initialWidth * 1.2)
    const newHeight = Math.floor(initialHeight * 1.2)
    await resizeViewport(page, newWidth, newHeight)

    const newViewport = await grabViewportSize()
    const newCrop = await grabSelectionBox()

    expect(newViewport.width).toBe(newWidth)
    expect(newViewport.height).toBe(newHeight)

    const newWidthRatio = newCrop.width / newViewport.width
    const newHeightRatio = newCrop.height / newViewport.height

    expect(newWidthRatio).toBe(initialWidthRatio)
    expect(newHeightRatio).toBe(initialHeightRatio)
  })

  test("[viewport] should maintain aspect ratio during resize when aspectRatio is set", async ({
    page,
    controls,
    ui,
  }) => {
    await controls.num("aspectRatio", "1.5")
    await ui.wait(100)

    const { width: initialWidth, height: initialHeight } = await grabViewportSize()
    const newWidth = Math.floor(initialWidth * 0.7)
    const newHeight = Math.floor(initialHeight * 0.7)
    await resizeViewport(page, newWidth, newHeight)

    const newCrop = await grabSelectionBox()
    const newAspectRatio = newCrop.width / newCrop.height

    expect(newAspectRatio).toBeCloseTo(1.5, 2)
  })

  test("[viewport] should keep crop within bounds after resize", async ({ page, ui }) => {
    const initialViewport = await grabViewportBox()
    const initialCrop = await grabSelectionBox()

    const relativeMaxX = initialViewport.width - initialCrop.width
    const relativeMaxY = initialViewport.height - initialCrop.height
    const relativeCropX = initialCrop.x - initialViewport.x
    const relativeCropY = initialCrop.y - initialViewport.y

    await I.dragSelection({ x: relativeMaxX - relativeCropX, y: relativeMaxY - relativeCropY })
    await ui.wait(100)

    const newWidth = Math.floor(initialViewport.width * 0.6)
    const newHeight = Math.floor(initialViewport.height * 0.6)
    await resizeViewport(page, newWidth, newHeight)

    const newViewport = await grabViewportBox()
    const newCrop = await grabSelectionBox()

    const relativeCropLeft = newCrop.x - newViewport.x
    const relativeCropTop = newCrop.y - newViewport.y
    const relativeCropRight = relativeCropLeft + newCrop.width
    const relativeCropBottom = relativeCropTop + newCrop.height

    expect(relativeCropLeft).toBeGreaterThanOrEqual(0)
    expect(relativeCropTop).toBeGreaterThanOrEqual(0)
    expect(relativeCropRight).toBeLessThanOrEqual(newViewport.width)
    expect(relativeCropBottom).toBeLessThanOrEqual(newViewport.height)
  })

  test("[viewport] should respect minSize constraints after resize", async ({ page, controls, ui }) => {
    await controls.num("minWidth", "100")
    await controls.num("minHeight", "80")
    await ui.wait(100)

    const newWidth = 150
    const newHeight = 120
    await resizeViewport(page, newWidth, newHeight)

    const newCrop = await grabSelectionBox()

    expect(newCrop.width).toBeGreaterThanOrEqual(100)
    expect(newCrop.height).toBeGreaterThanOrEqual(80)
  })

  test("[viewport] should respect maxSize constraints after resize", async ({ page, controls, ui }) => {
    await controls.num("maxWidth", "200")
    await controls.num("maxHeight", "150")
    await ui.wait(100)

    const { width: initialWidth, height: initialHeight } = await grabViewportSize()

    const newWidth = Math.floor(initialWidth * 1.5)
    const newHeight = Math.floor(initialHeight * 1.5)
    await resizeViewport(page, newWidth, newHeight)

    const newCrop = await grabSelectionBox()
    const newViewport = await grabViewportBox()

    const expectedMaxWidth = Math.min(200, newViewport.width)
    const expectedMaxHeight = Math.min(150, newViewport.height)

    expect(newCrop.width).toBeLessThanOrEqual(expectedMaxWidth)
    expect(newCrop.height).toBeLessThanOrEqual(expectedMaxHeight)
  })

  test("[viewport] should handle multiple sequential resizes", async ({ page }) => {
    const initialCrop = await grabSelectionBox()
    const { width: initialWidth, height: initialHeight } = await grabViewportSize()

    await resizeViewport(page, Math.floor(initialWidth * 0.8), Math.floor(initialHeight * 0.8))
    const afterShrink = await grabSelectionBox()

    await resizeViewport(page, Math.floor(initialWidth * 1.1), Math.floor(initialHeight * 1.1))
    const afterGrow = await grabSelectionBox()

    await resizeViewport(page, initialWidth, initialHeight)
    const finalCrop = await grabSelectionBox()

    expect(afterShrink.width).toBeLessThan(initialCrop.width)
    expect(afterGrow.width).toBeGreaterThan(afterShrink.width)

    expect(finalCrop.width).toBeCloseTo(initialCrop.width, 0)
    expect(finalCrop.height).toBeCloseTo(initialCrop.height, 0)
  })
})
