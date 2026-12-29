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

test.describe("image-cropper / setCrop API", () => {
  test.beforeEach(async ({ page }) => {
    I = new ImageCropperModel({ page })
    await open(page, "/image-cropper/basic")
  })

  test("[api] should place the selection at the given rect", async ({ page }) => {
    await I.dragSelection({ x: -60, y: -40 })
    const initialRect = await grabSelectionBox()

    await page.getByTestId("center-crop-button").click()

    const viewport = await grabViewportBox()
    const rect = await grabSelectionBox()

    expect(rect.width).toBe(initialRect.width)
    expect(rect.height).toBe(initialRect.height)
    expect(rect.x - viewport.x).toBeCloseTo((viewport.width - rect.width) / 2, 0)
    expect(rect.y - viewport.y).toBeCloseTo((viewport.height - rect.height) / 2, 0)
  })

  test("[api] should fill the viewport without an aspect ratio", async ({ page }) => {
    await page.getByTestId("fill-crop-button").click()

    const viewport = await grabViewportBox()
    const rect = await grabSelectionBox()

    expect(rect).toEqual(viewport)
  })

  test("[api] should constrain the rect to the aspect ratio", async ({ page, controls, ui }) => {
    await controls.num("aspectRatio", "1")
    await ui.wait(100)

    await page.getByTestId("fill-crop-button").click()

    const viewport = await grabViewportBox()
    const rect = await grabSelectionBox()

    expect(rect.width).toBe(rect.height)
    expect(rect.height).toBe(viewport.height)
    expect(rect.x).toBe(viewport.x)
    expect(rect.y).toBe(viewport.y)
  })

  test("[api] should keep zoom and pan", async ({ page, ui }) => {
    await I.wheelViewport({ deltaY: -100 })
    await ui.wait(100)
    await I.dragViewport({ x: 50, y: 30 })
    await ui.wait(100)

    const initialZoom = await I.grabZoom()
    const initialOffset = await I.grabOffset()
    const initialRotation = await I.grabRotation()

    await I.dragSelection({ x: -60, y: -40 })
    await page.getByTestId("center-crop-button").click()

    expect(await I.grabZoom()).toBe(initialZoom)
    expect(await I.grabOffset()).toEqual(initialOffset)
    expect(await I.grabRotation()).toBe(initialRotation)
  })
})
