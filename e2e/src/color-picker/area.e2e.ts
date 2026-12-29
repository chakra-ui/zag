import { ColorPickerModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ColorPickerModel

test.describe("color-picker / area", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/inline")
    await I.seeChannelInputValue("saturation", "100")
    await I.seeChannelInputValue("lightness", "50")
  })

  test("a click moves the thumb there and focuses it", async () => {
    await I.clickArea({ x: 0.25, y: 0.25 })
    await I.seeAreaThumbAt({ x: 0.25, y: 0.25 })
    await I.seeAreaThumbIsFocused()

    await I.seeChannelInputValue("saturation", "25")
    await I.seeChannelInputValue("lightness", "75")
  })

  test("dragging follows the pointer", async () => {
    await I.pressAreaAt({ x: 0.5, y: 0.5 })
    await I.moveAreaPointerTo({ x: 0.75, y: 0.25 })
    await I.seeAreaThumbAt({ x: 0.75, y: 0.25 })

    await I.releasePointer()
    await I.moveAreaPointerTo({ x: 0.1, y: 0.9 })
    await I.seeAreaThumbAt({ x: 0.75, y: 0.25 })
  })

  test("dragging past the edges stops at them", async () => {
    await I.pressAreaAt({ x: 0.5, y: 0.5 })
    await I.moveAreaPointerTo({ x: -0.3, y: 1.3 })
    await I.releasePointer()

    await I.seeAreaThumbAt({ x: 0, y: 1 })
    await I.seeChannelInputValue("saturation", "0")
    await I.seeChannelInputValue("lightness", "0")
  })

  test("arrow keys move one step on each axis", async () => {
    await I.focusAreaThumb()

    await I.pressKey("ArrowLeft", 3)
    await I.seeChannelInputValue("saturation", "97")

    await I.pressKey("ArrowRight")
    await I.seeChannelInputValue("saturation", "98")

    await I.pressKey("ArrowUp", 3)
    await I.seeChannelInputValue("lightness", "53")

    await I.pressKey("ArrowDown")
    await I.seeChannelInputValue("lightness", "52")
  })

  test("Shift moves ten steps", async () => {
    await I.focusAreaThumb()

    await I.pressKey("Shift+ArrowLeft")
    await I.seeChannelInputValue("saturation", "90")

    await I.pressKey("Shift+ArrowUp")
    await I.seeChannelInputValue("lightness", "60")
  })

  test("arrow keys stop at the edges", async () => {
    await I.focusAreaThumb()

    await I.pressKey("ArrowRight", 2)
    await I.seeChannelInputValue("saturation", "100")

    await I.pressKey("Shift+ArrowDown", 6)
    await I.seeChannelInputValue("lightness", "0")
  })

  test("a right click leaves the color alone", async ({ page }) => {
    await page.locator("[data-color-picker-area]").click({ button: "right", position: { x: 20, y: 20 } })
    await I.seeChannelInputValue("saturation", "100")
    await I.seeChannelInputValue("lightness", "50")
  })

  test("reaching black and coming back keeps the hue and saturation", async () => {
    await I.fillChannelInput("hue", "200")
    await I.pressKey("Enter")

    await I.focusAreaThumb()
    await I.pressKey("Shift+ArrowDown", 5)
    await I.seeChannelInputValue("hex", "#000000")

    await I.pressKey("Shift+ArrowUp", 5)
    await I.seeChannelInputValue("hue", "200")
    await I.seeChannelInputValue("saturation", "100")
    await I.seeChannelInputValue("lightness", "50")
  })
})
