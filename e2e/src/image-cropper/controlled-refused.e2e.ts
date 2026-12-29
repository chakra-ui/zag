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

test.describe("image-cropper / controlled-refused", () => {
  test.beforeEach(async ({ page }) => {
    I = new ImageCropperModel({ page })
    await open(page, "/image-cropper/controlled-refused")
  })

  test("[zoom] a refused wheel zoom leaves the image unchanged", async ({ page, ui }) => {
    await wheelViewportAt(page, { x: 0.2, y: 0.2 }, -100)
    await wheelViewportAt(page, { x: 0.2, y: 0.2 }, -100)
    await wheelViewportAt(page, { x: 0.2, y: 0.2 }, -100)
    await wheelViewportAt(page, { x: 0.2, y: 0.2 }, -100)
    await wheelViewportAt(page, { x: 0.2, y: 0.2 }, -100)
    await I.seeZoom(1.5)
    const offset = await I.grabOffset()

    await wheelViewportAt(page, { x: 0.2, y: 0.2 }, -100)
    await ui.wait(100)

    await I.seeZoom(1.5)
    expect(await I.grabOffset()).toEqual(offset)
    await expect(zoomOutput(page)).toHaveText("zoom: 1.5")
  })

  test("[zoom] a refused programmatic zoom leaves the image unchanged", async ({ page, ui }) => {
    await page.getByRole("button", { name: "Zoom in" }).click()
    await page.getByRole("button", { name: "Zoom in" }).click()
    await page.getByRole("button", { name: "Zoom in" }).click()
    await ui.wait(100)

    await I.seeZoom(1.4)
    await expect(zoomOutput(page)).toHaveText("zoom: 1.4")
  })

  test("[zoom] the owner can reset a zoom it accepted", async ({ page }) => {
    await wheelViewportAt(page, { x: 0.2, y: 0.2 }, -100)
    await I.seeZoom(1.1)

    await page.getByRole("button", { name: "Reset zoom" }).click()

    await I.seeZoom(1)
    expect(await I.grabOffset()).toEqual({ x: 0, y: 0 })
  })
})
