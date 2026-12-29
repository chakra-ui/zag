import { ImageCropperModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { loadQuadrantImage } from "./_utils"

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

test.describe("image-cropper / circle", () => {
  test.beforeEach(async ({ page }) => {
    I = new ImageCropperModel({ page })
    await open(page, "/image-cropper/circle")
  })

  test("should display the crop area in 1:1 aspect ratio", async () => {
    const { width, height } = await grabSelectionBox()
    expect(width).toBe(height)
  })

  test("should keep the crop area in 1:1 aspect ratio when resizing", async ({ ui }) => {
    await I.dragHandle("se", { x: 60, y: 100 })
    await ui.wait(100)

    const newRect = await grabSelectionBox()

    expect(newRect.width).toEqual(newRect.height)
  })

  test("should export the circle with transparent corners", async ({ page }) => {
    await loadQuadrantImage({ page, I })
    await page.getByRole("button", { name: "Export" }).click()
    const image = page.getByAltText("Cropped result")
    await expect(image).toBeVisible()

    const alpha = await image.evaluate((element: HTMLImageElement) => {
      const canvas = document.createElement("canvas")
      canvas.width = element.naturalWidth
      canvas.height = element.naturalHeight
      const ctx = canvas.getContext("2d")!
      ctx.drawImage(element, 0, 0)
      const at = (x: number, y: number) => ctx.getImageData(x, y, 1, 1).data[3]
      return { corner: at(0, 0), center: at(canvas.width / 2, canvas.height / 2) }
    })

    expect(alpha).toEqual({ corner: 0, center: 255 })
  })

  test("should keep the crop area in 1:1 aspect ratio when resizing with the keyboard", async () => {
    const initialRect = await grabSelectionBox()

    await I.focusSelection()
    await I.pressKey("Alt+Shift+ArrowLeft")

    const newRect = await grabSelectionBox()

    expect(newRect.width).toBe(initialRect.width - 10)
    expect(newRect.height).toEqual(newRect.width)
  })
})
