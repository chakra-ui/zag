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

async function resizeWithApi(page: Page, handle: string, step: number, action: "grow" | "shrink") {
  await page.getByTestId("resize-handle-select").selectOption(handle)
  await page.getByTestId("resize-step-input").fill(String(step))
  await page.getByTestId(`${action}-button`).click()
}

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
