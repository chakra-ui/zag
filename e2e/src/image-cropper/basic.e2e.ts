import { ImageCropperModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { loadQuadrantImage } from "./_utils"

let I: ImageCropperModel

async function open(page: Page, url: string) {
  await page.goto(url)
  // `data-ready` is set by the running machine, so it also waits for hydration (SSR images load before it)
  await I.seeImageIsReady()
}

async function getExportCenterColor(page: Page) {
  await page.getByRole("button", { name: "Export as Data URL" }).click()
  const image = page.getByAltText("Cropped result")
  await expect(image).toBeVisible()

  return image.evaluate((element: HTMLImageElement) => {
    const canvas = document.createElement("canvas")
    canvas.width = element.naturalWidth
    canvas.height = element.naturalHeight
    const ctx = canvas.getContext("2d")!
    ctx.drawImage(element, 0, 0)
    const [r, g, b] = ctx.getImageData(canvas.width / 2, canvas.height / 2, 1, 1).data
    return { r, g, b, width: canvas.width, height: canvas.height }
  })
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

async function grabNaturalImageScale(page: Page) {
  return page.locator("[data-image-cropper-image]").evaluate((image: HTMLImageElement) => ({
    x: image.naturalWidth / image.offsetWidth,
    y: image.naturalHeight / image.offsetHeight,
  }))
}

async function seeSelectionPosition(x: number, y: number) {
  const box = await grabSelectionBox()
  expect(box.x).toBe(x)
  expect(box.y).toBe(y)
}

async function seeSelectionSize(width: number, height: number) {
  const box = await grabSelectionBox()
  expect(box.width).toBe(width)
  expect(box.height).toBe(height)
}

// The example's controls outside the component

const flipCheckbox = (page: Page, axis: "horizontal" | "vertical") =>
  page.getByLabel(axis === "horizontal" ? "Horizontal" : "Vertical")

function setFlipCheckbox(page: Page, axis: "horizontal" | "vertical", checked: boolean) {
  return flipCheckbox(page, axis).setChecked(checked)
}

function toggleFlip(page: Page, axis: "horizontal" | "vertical") {
  return page.getByRole("button", { name: `Toggle ${axis} flip` }).click()
}

function fillSlider(page: Page, testId: string, value: string) {
  return page.locator(`input[type='range'][data-testid='${testId}']`).fill(value)
}

test.describe("image-cropper / resizable", () => {
  test.beforeEach(async ({ page }) => {
    I = new ImageCropperModel({ page })
    await open(page, "/image-cropper/basic")
  })

  test("should have no accessibility violation", async () => {
    await I.checkAccessibility()
  })

  test("should display image and crop selection", async () => {
    await I.seeImage()
    await I.seeSelection()
  })

  test("[pointer] should move crop selection by dragging", async () => {
    const initialRect = await grabSelectionBox()

    await I.dragSelection({ x: 50, y: 30 })

    await seeSelectionPosition(initialRect.x + 50, initialRect.y + 30)

    await seeSelectionSize(initialRect.width, initialRect.height)
  })

  test("[pointer] should resize crop selection using corner handle", async () => {
    const initialRect = await grabSelectionBox()

    await I.dragHandle("se", { x: 10, y: 15 })

    await seeSelectionSize(initialRect.width + 10, initialRect.height + 15)
  })

  test("[pointer] should resize crop selection using side handle", async () => {
    const initialRect = await grabSelectionBox()

    await I.dragHandle("e", { x: 20, y: 0 })

    await seeSelectionSize(initialRect.width + 20, initialRect.height)
  })

  test("[pointer] should resize crop selection using top handle", async () => {
    const initialRect = await grabSelectionBox()

    await I.dragHandle("n", { x: 0, y: -20 })

    await seeSelectionSize(initialRect.width, initialRect.height + 20)
  })

  test("[zoom] should zoom in using wheel", async ({ ui }) => {
    await I.wheelViewport({ deltaY: -100 })
    await ui.wait(100)

    await I.seeZoom(1.1)
  })

  test("[zoom] should zoom out using wheel", async ({ ui }) => {
    await I.wheelViewport({ deltaY: -100 })
    await ui.wait(100)

    await I.wheelViewport({ deltaY: 100 })
    await ui.wait(100)

    await I.seeZoom(1)
  })

  test("[escape] should restore the crop when pressing Escape during a drag", async ({ page }) => {
    const before = await grabSelectionBox()
    const center = { x: before.x + before.width / 2, y: before.y + before.height / 2 }

    await page.mouse.move(center.x, center.y)
    await page.mouse.down()
    await page.mouse.move(center.x + 60, center.y + 20, { steps: 5 })
    await I.pressKey("Escape")
    await page.mouse.up()

    expect(await grabSelectionBox()).toEqual(before)
  })

  test("[escape] should restore the pan when pressing Escape during a pan", async ({ page, ui }) => {
    await I.wheelViewport({ deltaY: -100 })
    await ui.wait(100)
    const before = await I.grabOffset()
    const viewport = await grabViewportBox()

    await page.mouse.move(viewport.x + 10, viewport.y + 10)
    await page.mouse.down()
    await page.mouse.move(viewport.x + 60, viewport.y + 40, { steps: 5 })
    await I.pressKey("Escape")
    await page.mouse.up()

    expect(await I.grabOffset()).toEqual(before)
  })

  test("[rtl] should keep arrow keys physical", async ({ controls }) => {
    await controls.select("dir", "rtl")
    const before = await grabSelectionBox()

    await I.focusSelection()
    await I.pressKey("ArrowRight")

    expect((await grabSelectionBox()).x).toBeGreaterThan(before.x)
  })

  test("[pan] should pan image when dragging overlay", async ({ ui }) => {
    await I.wheelViewport({ deltaY: -100 })
    await ui.wait(100)

    await I.dragViewport({ x: 50, y: 30 })
    await ui.wait(100)

    await I.seeOffset({ x: 25, y: 15 })
  })

  test("[aspectRatio] should maintain aspect ratio when resizing with constraint", async ({ controls, ui }) => {
    await controls.num("aspectRatio", "1")
    await ui.wait(100)

    await I.dragHandle("se", { x: 60, y: 60 })
    await ui.wait(100)

    const newRect = await grabSelectionBox()

    const aspectRatio = newRect.width / newRect.height
    const expectedRatio = 1

    expect(aspectRatio).toBe(expectedRatio)
  })

  test("[rotation] should rotate image", async ({ page }) => {
    await fillSlider(page, "rotation-slider", "45")

    await I.seeRotation(45)
  })

  test("[flip] should set flips via checkboxes", async ({ page }) => {
    await I.dontSeeImageIsFlipped("horizontal")
    await I.dontSeeImageIsFlipped("vertical")

    await setFlipCheckbox(page, "horizontal", true)
    await setFlipCheckbox(page, "vertical", true)

    await I.seeImageIsFlipped("horizontal")
    await I.seeImageIsFlipped("vertical")
    await expect(flipCheckbox(page, "horizontal")).toBeChecked()
    await expect(flipCheckbox(page, "vertical")).toBeChecked()

    await setFlipCheckbox(page, "horizontal", false)
    await setFlipCheckbox(page, "vertical", false)

    await I.dontSeeImageIsFlipped("horizontal")
    await I.dontSeeImageIsFlipped("vertical")
    await expect(flipCheckbox(page, "horizontal")).not.toBeChecked()
    await expect(flipCheckbox(page, "vertical")).not.toBeChecked()
  })

  test("[flip] should toggle and reset flips with actions", async ({ page }) => {
    await toggleFlip(page, "horizontal")
    await I.seeImageIsFlipped("horizontal")
    await expect(flipCheckbox(page, "horizontal")).toBeChecked()

    await toggleFlip(page, "horizontal")
    await I.dontSeeImageIsFlipped("horizontal")
    await expect(flipCheckbox(page, "horizontal")).not.toBeChecked()

    await toggleFlip(page, "vertical")
    await I.seeImageIsFlipped("vertical")
    await expect(flipCheckbox(page, "vertical")).toBeChecked()

    await page.getByRole("button", { name: "Reset flips" }).click()
    await I.dontSeeImageIsFlipped("horizontal")
    await I.dontSeeImageIsFlipped("vertical")
    await expect(flipCheckbox(page, "horizontal")).not.toBeChecked()
    await expect(flipCheckbox(page, "vertical")).not.toBeChecked()
  })

  test("[export] should match the crop after flip and rotation (#3238)", async ({ page }) => {
    await loadQuadrantImage({ page, I })
    await I.dragSelection({ x: 100, y: -30 })
    const crop = await grabSelectionBox()
    const imageScale = await grabNaturalImageScale(page)

    await setFlipCheckbox(page, "horizontal", true)
    const flipped = await getExportCenterColor(page)
    expect(flipped).toMatchObject({ r: 225, g: 29, b: 72 })
    expect(flipped.width).toBeCloseTo(crop.width * imageScale.x, 0)
    expect(flipped.height).toBeCloseTo(crop.height * imageScale.y, 0)

    await page.getByRole("button", { name: "Clear Preview" }).click()
    await page.getByTestId("reset-button").click()
    await I.dragSelection({ x: 100, y: -30 })

    // a free crop turns with the image, so it still covers the green quadrant
    await fillSlider(page, "rotation-slider", "90")
    const rotated = await getExportCenterColor(page)
    expect(rotated).toMatchObject({ r: 22, g: 163, b: 74 })
  })

  test("[keyboard + pointer] should lock aspect ratio with shift key during resize", async ({ ui }) => {
    const initialRect = await grabSelectionBox()
    const initialAspectRatio = initialRect.width / initialRect.height

    await ui.pressKeyDown("Shift")
    await I.dragHandle("se", { x: -60, y: -100 })
    await ui.pressKeyUp("Shift")
    await ui.wait(100)

    const newRect = await grabSelectionBox()
    const newAspectRatio = newRect.width / newRect.height

    expect(newAspectRatio).toBeCloseTo(initialAspectRatio, 2)
  })

  test("[minSize] should respect minimum crop size", async ({ controls, ui }) => {
    await controls.num("minWidth", "80")
    await controls.num("minHeight", "60")
    await ui.wait(100)

    await I.dragHandle("se", { x: -500, y: -500 })
    await ui.wait(100)

    const { width, height } = await grabSelectionBox()

    expect(width).toBe(80)
    expect(height).toBe(60)
  })

  test("[maxSize] should respect maximum crop size", async ({ controls, ui }) => {
    await controls.num("maxWidth", "200")
    await controls.num("maxHeight", "150")
    await ui.wait(100)

    await I.dragHandle("se", { x: 500, y: 500 })
    await ui.wait(100)

    const selectionRect = await grabSelectionBox()
    const viewportRect = await grabViewportBox()

    const expectedWidth = Math.min(200, viewportRect.width)
    const expectedHeight = Math.min(150, viewportRect.height)

    expect(selectionRect.width).toBe(expectedWidth)
    expect(selectionRect.height).toBe(expectedHeight)
  })

  test("[zoom] should allow programmatic zoom changes", async ({ page }) => {
    await fillSlider(page, "zoom-slider", "2")

    await I.seeZoom(2)
  })

  test("[keyboard] should move crop selection with arrow keys", async () => {
    const initialRect = await grabSelectionBox()

    await I.focusSelection()
    await I.pressKey("ArrowRight")
    await I.pressKey("ArrowDown")

    const newRect = await grabSelectionBox()

    expect(newRect.x).toBe(initialRect.x + 1)
    expect(newRect.y).toBe(initialRect.y + 1)
    expect(newRect.width).toBe(initialRect.width)
    expect(newRect.height).toBe(initialRect.height)
  })

  test("[keyboard] should resize width using Alt+Arrow keys", async () => {
    const initialRect = await grabSelectionBox()

    await I.focusSelection()
    await I.pressKey("Alt+ArrowRight")

    let rect = await grabSelectionBox()
    expect(rect.width).toBe(initialRect.width + 1)
    expect(rect.x).toBe(initialRect.x)

    await I.pressKey("Alt+ArrowLeft")

    rect = await grabSelectionBox()
    expect(rect.width).toBe(initialRect.width)
    expect(rect.x).toBe(initialRect.x)
  })

  test("[keyboard] should resize height using Alt+Arrow keys", async () => {
    const initialRect = await grabSelectionBox()

    await I.focusSelection()
    await I.pressKey("Alt+ArrowDown")

    let rect = await grabSelectionBox()
    expect(rect.height).toBe(initialRect.height + 1)
    expect(rect.y).toBe(initialRect.y)

    await I.pressKey("Alt+ArrowUp")

    rect = await grabSelectionBox()
    expect(rect.height).toBe(initialRect.height)
    expect(rect.y).toBe(initialRect.y)
  })

  test("[keyboard] should maintain aspect ratio when resizing with Alt+Arrow keys", async ({ controls, ui }) => {
    await controls.num("aspectRatio", "1")
    await ui.wait(100)

    const initialRect = await grabSelectionBox()

    await I.focusSelection()
    await I.pressKey("Alt+Shift+ArrowLeft")

    let rect = await grabSelectionBox()
    expect(rect.width).toBe(initialRect.width - 10)
    expect(rect.height).toBe(rect.width)
    expect(rect.x).toBe(initialRect.x)

    const prevRect = rect
    await I.pressKey("Alt+Shift+ArrowUp")

    rect = await grabSelectionBox()
    expect(rect.height).toBe(prevRect.height - 10)
    expect(rect.width).toBe(rect.height)
    expect(rect.y).toBe(prevRect.y)
  })

  test("[keyboard] should use larger step with shift modifier when resizing", async () => {
    const initialRect = await grabSelectionBox()

    await I.focusSelection()
    await I.pressKey("Alt+Shift+ArrowRight")

    const newRect = await grabSelectionBox()

    expect(newRect.width - initialRect.width).toBe(10)
    expect(newRect.height).toBe(initialRect.height)
  })

  test("[keyboard] should use largest step with ctrl modifier when resizing", async () => {
    const initialRect = await grabSelectionBox()

    await I.focusSelection()
    await I.pressKey("Control+Alt+ArrowLeft")

    const newRect = await grabSelectionBox()

    expect(initialRect.width - newRect.width).toBe(50)
    expect(newRect.height).toBe(initialRect.height)
  })

  test("[keyboard] should use largest step with meta modifier when resizing", async () => {
    const initialRect = await grabSelectionBox()

    await I.focusSelection()
    await I.pressKey("Meta+Alt+ArrowLeft")

    const newRect = await grabSelectionBox()

    expect(initialRect.width - newRect.width).toBe(50)
    expect(newRect.height).toBe(initialRect.height)
  })

  test("[keyboard] should respect minimum size constraints when resizing", async ({ controls, ui }) => {
    await controls.num("minWidth", "100")
    await controls.num("minHeight", "80")
    await ui.wait(100)

    await I.focusSelection()

    await I.pressKey("Control+Alt+ArrowLeft", 10)
    await I.pressKey("Control+Alt+ArrowUp", 10)

    const { width, height } = await grabSelectionBox()

    expect(width).toBe(100)
    expect(height).toBe(80)
  })

  test("[keyboard] should respect maximum size constraints when resizing", async ({ controls, ui }) => {
    await controls.num("maxWidth", "250")
    await controls.num("maxHeight", "200")
    await ui.wait(100)

    await I.focusSelection()

    await I.pressKey("Control+Alt+ArrowRight", 10)
    await I.pressKey("Control+Alt+ArrowDown", 10)

    const selectionRect = await grabSelectionBox()
    const viewportRect = await grabViewportBox()

    const expectedWidth = Math.min(250, viewportRect.width)
    const expectedHeight = Math.min(200, viewportRect.height)

    expect(selectionRect.width).toBe(expectedWidth)
    expect(selectionRect.height).toBe(expectedHeight)
  })

  test("[keyboard] should not move selection outside viewport bounds", async () => {
    await I.focusSelection()

    await I.pressKey("Control+ArrowLeft", 10)
    await I.pressKey("Control+ArrowUp", 10)

    const selectionRect = await grabSelectionBox()
    const viewportRect = await grabViewportBox()
    const relativeX = Math.round(selectionRect.x - viewportRect.x)
    const relativeY = Math.round(selectionRect.y - viewportRect.y)

    expect(relativeX).toBe(0)
    expect(relativeY).toBe(0)
  })
})
