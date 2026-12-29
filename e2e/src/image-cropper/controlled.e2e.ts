import { ImageCropperModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: ImageCropperModel

async function open(page: Page, url: string) {
  await page.goto(url)
  // `data-ready` is set by the running machine, so it also waits for hydration (SSR images load before it)
  await I.seeImageIsReady()
}

async function grabViewportBox() {
  const box = await I.grabViewportBox()
  if (!box) throw new Error("viewport has no box")
  return box
}

/** Wheels at a point of the viewport, given as fractions of its size */
async function wheelViewportAt(page: Page, at: { x: number; y: number }, deltaY: number) {
  const box = await grabViewportBox()
  await page.mouse.move(box.x + box.width * at.x, box.y + box.height * at.y)
  await page.mouse.wheel(0, deltaY)
}

const zoomOutput = (page: Page) => page.getByTestId("zoom-output")

test.describe("image-cropper / controlled", () => {
  test.beforeEach(async ({ page }) => {
    I = new ImageCropperModel({ page })
    await open(page, "/image-cropper/controlled")
  })

  test("[zoom] a wheel zoom updates the owner and keeps the point under the pointer", async ({ page }) => {
    await wheelViewportAt(page, { x: 0.2, y: 0.2 }, -100)

    await I.seeZoom(1.1)
    await expect(zoomOutput(page)).toHaveText("zoom: 1.1")
    expect((await I.grabOffset())?.x).toBeGreaterThan(0)
  })

  test("[zoom] zoom steps stay exact", async ({ page }) => {
    await wheelViewportAt(page, { x: 0.5, y: 0.5 }, -100)
    await wheelViewportAt(page, { x: 0.5, y: 0.5 }, -100)
    await wheelViewportAt(page, { x: 0.5, y: 0.5 }, -100)

    await expect(zoomOutput(page)).toHaveText("zoom: 1.3")
  })

  test("[zoom] a zoom set by the owner zooms about the crop", async ({ page }) => {
    await page.getByRole("button", { name: "2x" }).click()

    await I.seeZoom(2)
    expect(await I.grabOffset()).toEqual({ x: 0, y: 0 })
  })

  test("[zoom] a zoom past maxZoom is clamped", async ({ page }) => {
    await page.getByRole("button", { name: "10x" }).click()
    await I.seeZoom(5)
  })
})
