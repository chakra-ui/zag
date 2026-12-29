import { ColorPickerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: ColorPickerModel

const output = (page: Page, label: string) => page.getByLabel(label, { exact: true })
const clickButton = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).click()

async function seeOutputsMatch(page: Page, source: string, target: string) {
  const value = await output(page, source).textContent()
  await expect(output(page, target)).toHaveText(value ?? "")
}

test.describe("color-picker / swatches", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/swatches")
  })

  test("should mark the swatch matching the value as checked", async ({ page }) => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeSwatchTriggerIsChecked({ value: "#3B82F6" })
    await expect(
      page.locator('[data-color-picker-swatch-trigger][data-value="#3B82F6"] [data-color-picker-swatch-indicator]'),
    ).toBeVisible()
  })

  test("should select a swatch and close the picker", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.clickSwatchTrigger({ value: "#EF4444" })
    await I.dontSeeContent()
    await I.seeChannelInputValue("hex", "#EF4444")
    await I.seeTriggerIsFocused()
  })

  test("the trigger is named after the label, then its own label", async ({ page }) => {
    // the full accessible name, which joins both labelledby ids
    await expect(page.locator("[data-color-picker-trigger]")).toHaveAccessibleName(
      "Brand color select color. current color is rgba(59, 130, 246, 1)",
    )
  })
})

test.describe("color-picker / swatch-only", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/swatch-only")
  })

  test("should update the value text when a swatch is clicked", async () => {
    await I.seeValueText("rgba(34, 197, 94, 1)")
    await I.seeSwatchTriggerIsChecked({ value: "#22C55E" })

    await I.clickSwatchTrigger({ value: "#A855F7" })
    await I.seeValueText("rgba(168, 85, 247, 1)")
    await I.seeSwatchTriggerIsChecked({ value: "#A855F7" })
    await I.dontSeeSwatchTriggerIsChecked({ value: "#22C55E" })
  })
})

test.describe("color-picker / form", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/form")
  })

  test("should submit the hidden input value", async ({ page }) => {
    await expect(page.locator('input[name="color"]')).toHaveAttribute("required", "")
    await clickButton(page, "Submit")
    await expect(output(page, "Submitted value")).toHaveText("rgba(59, 130, 246, 1)")

    await I.fillChannelInput("hex", "#ff0000")
    await I.pressKey("Enter")
    await clickButton(page, "Submit")
    await expect(output(page, "Submitted value")).toHaveText("rgba(255, 0, 0, 1)")
  })

  test("should restore the default value on reset", async ({ page }) => {
    await I.fillChannelInput("hex", "#ff0000")
    await I.pressKey("Enter")
    await I.seeChannelInputValue("hex", "#FF0000")
    await clickButton(page, "Reset")
    await I.seeChannelInputValue("hex", "#3B82F6")
  })
})

test.describe("color-picker / disabled-readonly", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/color-picker/disabled-readonly")
  })

  /** The picker whose label reads exactly `label` */
  const picker = (page: Page, label: string) =>
    new ColorPickerModel({
      locator: page.locator("[data-color-picker-root]").filter({
        has: page.locator("[data-color-picker-label]").getByText(label, { exact: true }),
      }),
    })

  const errorText = (page: Page) => page.getByText("Pick a color with enough contrast")

  test("should not open a disabled picker", async ({ page }) => {
    const disabled = picker(page, "Disabled")
    await disabled.seeTriggerIsDisabled()
    await disabled.seeChannelInputIsDisabled("hex")
  })

  test("should not open a read-only picker", async ({ page }) => {
    const readOnly = picker(page, "Read-only")
    await readOnly.seeChannelInputIsReadOnly("hex")
    await readOnly.clickTrigger()
    await readOnly.dontSeeContent()
  })

  test("should toggle the invalid state", async ({ page }) => {
    const invalid = picker(page, "Invalid")
    await invalid.seeIsInvalid()
    await expect(errorText(page)).toBeVisible()

    await page.getByRole("checkbox", { name: "Mark as invalid" }).click()
    await invalid.dontSeeIsInvalid()
    await expect(errorText(page)).toHaveCount(0)
  })
})

test.describe("color-picker / change-end", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/change-end")
  })

  test("should only commit the value when the drag ends", async ({ page }) => {
    await expect(output(page, "Live value")).toHaveText("#258CF4")
    await expect(output(page, "Committed value")).toHaveText("#258CF4")

    // press the area thumb and hold it at the area's left edge
    const thumb = await page.locator("[data-color-picker-area-thumb]").boundingBox()
    const area = await I.grabAreaBox()
    await page.mouse.move(thumb!.x + thumb!.width / 2, thumb!.y + thumb!.height / 2)
    await page.mouse.down()
    await page.mouse.move(area!.x + 1, area!.y + area!.height / 2, { steps: 10 })
    await expect(output(page, "Live value")).not.toHaveText("#258CF4")
    await expect(output(page, "Committed value")).toHaveText("#258CF4")

    await page.mouse.up()
    await expect(output(page, "Committed value")).not.toHaveText("#258CF4")
    await seeOutputsMatch(page, "Live value", "Committed value")
  })

  test("should commit the value on each key press", async ({ page }) => {
    await I.focusChannelSliderThumb("hue")
    await I.pressKey("ArrowRight")
    await expect(output(page, "Committed value")).toHaveText("#2589F4")

    await I.focusAreaThumb()
    await I.pressKey("ArrowLeft")
    await seeOutputsMatch(page, "Live value", "Committed value")
  })

  test("should describe the thumbs with readable values", async () => {
    await I.seeChannelSliderThumbValueText("hue", "210°, vibrant cyan blue")
    await I.seeAreaThumbValueText("Saturation 90%, Lightness 55%, vibrant cyan blue")
  })

  test("should move the area's y channel with page keys and the x channel with Home and End", async () => {
    await I.focusAreaThumb()
    await I.pressKey("PageUp")
    await I.seeAreaThumbValueText("Saturation 90%, Lightness 65%, light cyan blue")

    await I.pressKey("Home")
    await I.seeAreaThumbValueText("Saturation 80%, Lightness 65%, light cyan blue")

    await I.pressKey("End")
    await I.seeAreaThumbValueText("Saturation 90%, Lightness 65%, light cyan blue")
  })
})

test.describe("color-picker / open-controlled", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/open-controlled")
  })

  test("should open and close from the external button", async ({ page }) => {
    await expect(output(page, "Open state")).toHaveText("false")

    await clickButton(page, "Open picker")
    await I.seeContent()
    await expect(output(page, "Open state")).toHaveText("true")

    await clickButton(page, "Close picker")
    await I.dontSeeContent()
    await expect(output(page, "Open state")).toHaveText("false")
  })

  test("should sync the open state when dismissed", async ({ page }) => {
    await I.clickTrigger()
    await I.seeContent()
    await expect(output(page, "Open state")).toHaveText("true")

    await I.pressKey("Escape")
    await I.dontSeeContent()
    await expect(output(page, "Open state")).toHaveText("false")
  })
})

test.describe("color-picker / channel-inputs", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/channel-inputs")
  })

  const formatSelect = (page: Page) => page.locator("[data-color-picker-format-select]")

  test("should start the format select on the default format", async ({ page }) => {
    await expect(formatSelect(page)).toHaveValue("hsla")
    await I.seeChannelInputs(["hue", "saturation", "lightness", "alpha"])
  })

  test("should render the channel inputs of the active format", async ({ page }) => {
    await I.seeChannelInputValue("lightness", "60")

    await formatSelect(page).selectOption("rgba")
    await I.seeChannelInputs(["red", "green", "blue", "alpha"])
    await I.seeChannelInputValue("red", "59")
    await I.seeChannelInputValue("green", "130")
    await I.seeChannelInputValue("blue", "246")

    await formatSelect(page).selectOption("hsba")
    await I.seeChannelInputs(["hue", "saturation", "brightness", "alpha"])
    await I.seeChannelInputValue("brightness", "96")
  })

  test("should update the color from a channel input", async ({ page }) => {
    await formatSelect(page).selectOption("rgba")
    await I.seeChannelInputValue("red", "59")
    await I.fillChannelInput("red", "255")
    await I.pressKey("Enter")
    await expect(output(page, "Color value")).toHaveText("rgba(255, 130, 246, 1)")
    await I.seeChannelInputValue("hex", "#FF82F6", { within: "content" })
  })

  test("should step a channel input with the arrow keys", async ({ page }) => {
    await formatSelect(page).selectOption("rgba")
    await I.seeChannelInputValue("red", "59")
    await I.focusChannelInput("red")
    await I.pressKey("ArrowUp", 2)
    await expect(output(page, "Color value")).toHaveText("rgba(61, 130, 246, 1)")

    await I.pressKey("Shift+ArrowDown")
    await I.seeChannelInputValue("red", "51")
  })
})

test.describe("color-picker / hex-value", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/hex-value")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("arrow keys should move the hue when the hex stays the same", async ({ page }) => {
    await I.focusChannelSliderThumb("hue")
    await I.pressKey("ArrowRight")
    await I.seeChannelSliderValue("hue", "222")
    await I.seeChannelSliderValueText("hue", "222°")
    await expect(output(page, "Hex value")).toHaveText("#111827")

    await I.pressKey("ArrowRight", 9)
    await I.seeChannelSliderValue("hue", "231")
    await expect(output(page, "Hex value")).toHaveText("#111427")
  })

  test("arrow keys should move the hue of a slider with its own format", async ({ page }) => {
    await page.getByLabel("Slider format").selectOption("hsla")
    await I.focusChannelSliderThumb("hue")
    await I.pressKey("ArrowRight", 2)
    await I.seeChannelSliderValue("hue", "223")
    await I.seeChannelSliderValueText("hue", "223°")
  })

  test("a new hex from the parent should replace the edited hue", async ({ page }) => {
    await I.focusChannelSliderThumb("hue")
    await I.pressKey("ArrowRight")
    await I.seeChannelSliderValue("hue", "222")

    await clickButton(page, "Set to #336699")
    await I.seeChannelSliderValue("hue", "210")
  })
})

test.describe("color-picker / set-channel", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/set-channel")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("the slider, input and value text should agree on the hue of a gray", async () => {
    await I.focusChannelSliderThumb("hue")
    await I.pressKey("ArrowRight", 3)
    await I.seeChannelSliderValue("hue", "3")
    await I.seeChannelSliderValueText("hue", "3°")
    await I.seeChannelInputValue("hue", "3")
    await I.seeValueText("rgba(128, 128, 128, 1)")
  })

  test("typing a hue on a gray should apply once it has saturation", async () => {
    await I.fillChannelInput("hue", "120")
    await I.pressKey("Enter")
    await I.seeChannelSliderValue("hue", "120")
    await I.seeValueText("rgba(128, 128, 128, 1)")

    await I.fillChannelInput("saturation", "100")
    await I.pressKey("Enter")
    await I.seeValueText("rgba(0, 128, 0, 1)")
  })

  test("setChannelValue should keep the hue of a gray", async ({ page }) => {
    await clickButton(page, "Set hue to 120")
    await I.seeChannelSliderValue("hue", "120")
    await I.seeChannelInputValue("hue", "120")

    await clickButton(page, "Set saturation to 100")
    await I.seeValueText("rgba(0, 128, 0, 1)")
  })

  test("setAlpha should keep the hue of a gray", async ({ page }) => {
    await I.focusChannelSliderThumb("hue")
    await I.pressKey("ArrowRight", 3)
    await clickButton(page, "Set alpha to 0.5")
    await I.seeValueText("rgba(128, 128, 128, 0.5)")
    await I.seeChannelSliderValue("hue", "3")
  })
})

test.describe("color-picker / input-only", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/input-only")
  })

  test("should update the value from the hex input", async ({ page }) => {
    await expect(page.locator("[data-color-picker-content]")).toHaveCount(0)
    await I.seeEyeDropperTrigger()
    await I.fillChannelInput("hex", "#00ff00")
    await I.pressKey("Enter")
    await I.seeValueText("rgba(0, 255, 0, 1)")
  })

  test("the eye dropper is enabled where the browser supports it", async () => {
    await I.dontSeeEyeDropperIsUnsupported()
  })

  test("the eye dropper is disabled where the browser lacks it", async ({ page }) => {
    await page.addInitScript(() => {
      delete (window as any).EyeDropper
    })
    await page.goto("/color-picker/input-only")
    await I.seeEyeDropperIsUnsupported()
  })
})

test.describe("color-picker / swatches-with-trigger", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/swatches-with-trigger")
  })

  test("should save the current color as a swatch once", async ({ page }) => {
    await I.seeNumberOfSwatchTriggers(3)
    await I.clickTrigger()
    await I.seeContent()
    await I.fillChannelInput("hex", "#a855f7", { within: "content" })
    await I.pressKey("Enter")
    await I.seeValueText("rgba(168, 85, 247, 1)")

    await clickButton(page, "Save")
    await I.seeNumberOfSwatchTriggers(4)
    await I.seeSwatchTriggerIsChecked({ value: "#A855F7" })

    await clickButton(page, "Save")
    await I.seeNumberOfSwatchTriggers(4)
  })

  test("should select a preset swatch", async () => {
    await I.clickSwatchTrigger({ value: "#EF4444" })
    await I.seeValueText("rgba(239, 68, 68, 1)")
  })
})

test.describe("color-picker / oklch gamut", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/oklch")
  })

  test("the area stays painted after the oklch chroma slider moves", async ({ page }) => {
    await I.clickTrigger()
    await I.seeAreaThumbIsFocused()
    await I.dragChannelSliderThumb({ channel: "chroma", at: 1 })
    await expect(page.locator("[data-color-picker-area-background]")).not.toHaveCSS("background-image", "none")
  })

  test("a track click after a committed input keeps the slider's value", async () => {
    await I.clickTrigger()
    await I.seeAreaThumbIsFocused()
    await I.fillChannelInput("chroma", "0.1", { within: "content" })
    await I.pressKey("Enter")
    await I.clickChannelSliderTrack({ channel: "chroma", at: 0.5 })
    await I.seeChannelInputValue("chroma", "0.25", { within: "content" })
  })

  test("without a gamut, a typed chroma is kept", async () => {
    await I.clickTrigger()
    await I.seeAreaThumbIsFocused()
    await I.fillChannelInput("chroma", "0.4", { within: "content" })
    await I.pressKey("Enter")
    await I.seeChannelInputValue("chroma", "0.4", { within: "content" })
  })

  test("an sRGB gamut brings a typed chroma inside sRGB", async ({ ui, controls }) => {
    await ui.clickControls()
    await controls.select("gamut", "srgb")
    await I.clickTrigger()
    await I.seeAreaThumbIsFocused()
    await I.fillChannelInput("chroma", "0.4", { within: "content" })
    await I.pressKey("Enter")
    await I.seeChannelInputValue("chroma", "0.193", { within: "content" })
  })

  test("a P3 gamut keeps more chroma than sRGB", async ({ ui, controls }) => {
    await ui.clickControls()
    await controls.select("gamut", "p3")
    await I.clickTrigger()
    await I.seeAreaThumbIsFocused()
    await I.fillChannelInput("chroma", "0.4", { within: "content" })
    await I.pressKey("Enter")
    await I.seeChannelInputValue("chroma", "0.218", { within: "content" })
  })

  test("the slider thumb follows the pointer past the edge, then settles on the value", async ({
    page,
    ui,
    controls,
  }) => {
    await ui.clickControls()
    await controls.select("gamut", "srgb")
    await I.clickTrigger()
    await I.seeAreaThumbIsFocused()

    // hold the chroma thumb at 90% of the track
    const thumb = await page.locator('[data-color-picker-channel-slider-thumb][data-channel="chroma"]').boundingBox()
    const track = await page.locator('[data-color-picker-channel-slider-track][data-channel="chroma"]').boundingBox()
    await page.mouse.move(thumb!.x + thumb!.width / 2, thumb!.y + thumb!.height / 2)
    await page.mouse.down()
    await page.mouse.move(track!.x + track!.width * 0.9, track!.y + track!.height / 2, { steps: 10 })
    await I.seeChannelSliderThumbAt({ channel: "chroma", at: 0.9 })

    await page.mouse.up()
    await I.seeChannelSliderThumbAt({ channel: "chroma", at: 0.386 })
  })
})
