import { ImageCropperModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../_test"

let I: ImageCropperModel

const quadrantImage = `
  <svg xmlns="http://www.w3.org/2000/svg" width="1000" height="600">
    <path fill="#e11d48" d="M0 0h500v300H0z"/>
    <path fill="#16a34a" d="M500 0h500v300H500z"/>
    <path fill="#2563eb" d="M0 300h500v300H0z"/>
    <path fill="#ca8a04" d="M500 300h500v300H500z"/>
  </svg>
`

async function open(page: Page, url: string) {
  await page.goto(url)
  // `data-ready` is set by the running machine, so it also waits for hydration (SSR images load before it)
  await I.seeImageIsReady()
}

async function loadQuadrantImage(page: Page) {
  await page.route("https://images.unsplash.com/**", (route) =>
    route.fulfill({
      contentType: "image/svg+xml",
      headers: { "access-control-allow-origin": "*" },
      body: quadrantImage,
    }),
  )
  await page.reload()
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

async function resizeWithApi(page: Page, handle: string, step: number, action: "grow" | "shrink") {
  await page.getByTestId("resize-handle-select").selectOption(handle)
  await page.getByTestId("resize-step-input").fill(String(step))
  await page.getByTestId(`${action}-button`).click()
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
    await loadQuadrantImage(page)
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

  test("[keyboard] should remain focusable and pan the image with arrow keys", async ({ page, controls, ui }) => {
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

test.describe("image-cropper / resize API", () => {
  test.beforeEach(async ({ page }) => {
    I = new ImageCropperModel({ page })
    await open(page, "/image-cropper/basic")
  })

  test("[api] should grow selection using right handle", async ({ page, ui }) => {
    const initialRect = await grabSelectionBox()

    await resizeWithApi(page, "e", 20, "grow")
    await ui.wait(100)

    const newRect = await grabSelectionBox()

    expect(newRect.width).toBe(initialRect.width + 20)
    expect(newRect.height).toBe(initialRect.height)
    expect(newRect.x).toBe(initialRect.x)
    expect(newRect.y).toBe(initialRect.y)
  })

  test("[api] should shrink selection using right handle", async ({ page, ui }) => {
    const initialRect = await grabSelectionBox()

    await resizeWithApi(page, "e", 15, "shrink")
    await ui.wait(100)

    const newRect = await grabSelectionBox()

    expect(newRect.width).toBe(initialRect.width - 15)
    expect(newRect.height).toBe(initialRect.height)
    expect(newRect.x).toBe(initialRect.x)
    expect(newRect.y).toBe(initialRect.y)
  })

  test("[api] should grow selection using left handle", async ({ page, ui }) => {
    const initialRect = await grabSelectionBox()

    await resizeWithApi(page, "w", 20, "grow")
    await ui.wait(100)

    const newRect = await grabSelectionBox()

    expect(newRect.width).toBe(initialRect.width + 20)
    expect(newRect.height).toBe(initialRect.height)
    expect(newRect.x).toBe(initialRect.x - 20)
    expect(newRect.y).toBe(initialRect.y)
  })

  test("[api] should shrink selection using left handle", async ({ page, ui }) => {
    const initialRect = await grabSelectionBox()

    await resizeWithApi(page, "w", 15, "shrink")
    await ui.wait(100)

    const newRect = await grabSelectionBox()

    expect(newRect.width).toBe(initialRect.width - 15)
    expect(newRect.height).toBe(initialRect.height)
    expect(newRect.x).toBe(initialRect.x + 15)
    expect(newRect.y).toBe(initialRect.y)
  })

  test("[api] should grow selection using bottom handle", async ({ page, ui }) => {
    const initialRect = await grabSelectionBox()

    await resizeWithApi(page, "s", 25, "grow")
    await ui.wait(100)

    const newRect = await grabSelectionBox()

    expect(newRect.width).toBe(initialRect.width)
    expect(newRect.height).toBe(initialRect.height + 25)
    expect(newRect.x).toBe(initialRect.x)
    expect(newRect.y).toBe(initialRect.y)
  })

  test("[api] should shrink selection using bottom handle", async ({ page, ui }) => {
    const initialRect = await grabSelectionBox()

    await resizeWithApi(page, "s", 20, "shrink")
    await ui.wait(100)

    const newRect = await grabSelectionBox()

    expect(newRect.width).toBe(initialRect.width)
    expect(newRect.height).toBe(initialRect.height - 20)
    expect(newRect.x).toBe(initialRect.x)
    expect(newRect.y).toBe(initialRect.y)
  })

  test("[api] should grow selection using top handle", async ({ page, ui }) => {
    const initialRect = await grabSelectionBox()

    await resizeWithApi(page, "n", 25, "grow")
    await ui.wait(100)

    const newRect = await grabSelectionBox()

    expect(newRect.width).toBe(initialRect.width)
    expect(newRect.height).toBe(initialRect.height + 25)
    expect(newRect.x).toBe(initialRect.x)
    expect(newRect.y).toBe(initialRect.y - 25)
  })

  test("[api] should shrink selection using top handle", async ({ page, ui }) => {
    const initialRect = await grabSelectionBox()

    await resizeWithApi(page, "n", 20, "shrink")
    await ui.wait(100)

    const newRect = await grabSelectionBox()

    expect(newRect.width).toBe(initialRect.width)
    expect(newRect.height).toBe(initialRect.height - 20)
    expect(newRect.x).toBe(initialRect.x)
    expect(newRect.y).toBe(initialRect.y + 20)
  })

  test("[api] should grow selection using bottom-right corner handle", async ({ page, ui }) => {
    const initialRect = await grabSelectionBox()

    await resizeWithApi(page, "se", 30, "grow")
    await ui.wait(100)

    const newRect = await grabSelectionBox()

    expect(newRect.width).toBe(initialRect.width + 30)
    expect(newRect.height).toBe(initialRect.height + 30)
    expect(newRect.x).toBe(initialRect.x)
    expect(newRect.y).toBe(initialRect.y)
  })

  test("[api] should shrink selection using bottom-right corner handle", async ({ page, ui }) => {
    const initialRect = await grabSelectionBox()

    await resizeWithApi(page, "se", 25, "shrink")
    await ui.wait(100)

    const newRect = await grabSelectionBox()

    expect(newRect.width).toBe(initialRect.width - 25)
    expect(newRect.height).toBe(initialRect.height - 25)
    expect(newRect.x).toBe(initialRect.x)
    expect(newRect.y).toBe(initialRect.y)
  })

  test("[api] should grow selection using top-left corner handle", async ({ page, ui }) => {
    const initialRect = await grabSelectionBox()

    await resizeWithApi(page, "nw", 30, "grow")
    await ui.wait(100)

    const newRect = await grabSelectionBox()

    expect(newRect.width).toBe(initialRect.width + 30)
    expect(newRect.height).toBe(initialRect.height + 30)
    expect(newRect.x).toBe(initialRect.x - 30)
    expect(newRect.y).toBe(initialRect.y - 30)
  })

  test("[api] should shrink selection using top-left corner handle", async ({ page, ui }) => {
    const initialRect = await grabSelectionBox()

    await resizeWithApi(page, "nw", 25, "shrink")
    await ui.wait(100)

    const newRect = await grabSelectionBox()

    expect(newRect.width).toBe(initialRect.width - 25)
    expect(newRect.height).toBe(initialRect.height - 25)
    expect(newRect.x).toBe(initialRect.x + 25)
    expect(newRect.y).toBe(initialRect.y + 25)
  })

  test("[api] should grow selection using top-right corner handle", async ({ page, ui }) => {
    const initialRect = await grabSelectionBox()

    await resizeWithApi(page, "ne", 30, "grow")
    await ui.wait(100)

    const newRect = await grabSelectionBox()

    expect(newRect.width).toBe(initialRect.width + 30)
    expect(newRect.height).toBe(initialRect.height + 30)
    expect(newRect.x).toBe(initialRect.x)
    expect(newRect.y).toBe(initialRect.y - 30)
  })

  test("[api] should shrink selection using top-right corner handle", async ({ page, ui }) => {
    const initialRect = await grabSelectionBox()

    await resizeWithApi(page, "ne", 25, "shrink")
    await ui.wait(100)

    const newRect = await grabSelectionBox()

    expect(newRect.width).toBe(initialRect.width - 25)
    expect(newRect.height).toBe(initialRect.height - 25)
    expect(newRect.x).toBe(initialRect.x)
    expect(newRect.y).toBe(initialRect.y + 25)
  })

  test("[api] should grow selection using bottom-left corner handle", async ({ page, ui }) => {
    const initialRect = await grabSelectionBox()

    await resizeWithApi(page, "sw", 30, "grow")
    await ui.wait(100)

    const newRect = await grabSelectionBox()

    expect(newRect.width).toBe(initialRect.width + 30)
    expect(newRect.height).toBe(initialRect.height + 30)
    expect(newRect.x).toBe(initialRect.x - 30)
    expect(newRect.y).toBe(initialRect.y)
  })

  test("[api] should shrink selection using bottom-left corner handle", async ({ page, ui }) => {
    const initialRect = await grabSelectionBox()

    await resizeWithApi(page, "sw", 25, "shrink")
    await ui.wait(100)

    const newRect = await grabSelectionBox()

    expect(newRect.width).toBe(initialRect.width - 25)
    expect(newRect.height).toBe(initialRect.height - 25)
    expect(newRect.x).toBe(initialRect.x + 25)
    expect(newRect.y).toBe(initialRect.y)
  })

  test("[api] should respect minimum size when shrinking", async ({ page, controls, ui }) => {
    await controls.num("minWidth", "100")
    await controls.num("minHeight", "80")
    await ui.wait(100)

    await resizeWithApi(page, "se", 500, "shrink")
    await ui.wait(100)

    const { width, height } = await grabSelectionBox()

    expect(width).toBe(100)
    expect(height).toBe(80)
  })

  test("[api] should respect maximum size when growing", async ({ page, controls, ui }) => {
    await controls.num("maxWidth", "200")
    await controls.num("maxHeight", "150")
    await ui.wait(100)

    await resizeWithApi(page, "se", 500, "grow")
    await ui.wait(100)

    const selectionRect = await grabSelectionBox()
    const viewportRect = await grabViewportBox()

    const expectedWidth = Math.min(200, viewportRect.width)
    const expectedHeight = Math.min(150, viewportRect.height)

    expect(selectionRect.width).toBe(expectedWidth)
    expect(selectionRect.height).toBe(expectedHeight)
  })
})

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
    await loadQuadrantImage(page)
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
