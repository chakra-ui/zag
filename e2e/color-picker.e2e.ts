import { expect, test } from "./_test"
import { ColorPickerModel } from "./models/color-picker.model"

const INITIAL_VALUE = "#FF0000"
const PINK_VALUE = "#FFC0CB"
const FIRST_SWATCH_VALUE = "#F47373"

let I: ColorPickerModel

test.describe("color-picker", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel(page)
    await I.goto()
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility(".color-picker")
  })

  test("should mark the inputs and thumbs invalid", async () => {
    await I.dontSeeHexInputIsInvalid()
    await I.clickControls()
    await I.controls.bool("invalid")
    await I.seeHexInputIsInvalid()

    await I.clickTrigger()
    await I.seeAreaThumbIsInvalid()
    await I.seeChannelThumbIsInvalid("hue")
    await I.seeChannelThumbIsInvalid("alpha")
  })

  test("[closed] typing the same native css colors switch show hex", async () => {
    await I.type("red")
    await I.pressKey("Enter")
    await I.clickOutside()
    await I.seeHexInputHasValue(INITIAL_VALUE)
  })

  test("[closed] typing different native css colors should update color", async () => {
    await I.type("pink")
    await I.pressKey("Enter")
    await I.clickOutside()
    await I.seeHexInputHasValue(PINK_VALUE)
  })

  test("[closed] typing in alpha should update color", async () => {
    await I.typeInAlphaInput("0.3")
    await I.pressKey("Enter")
    await I.seeValueText("hsla(0, 100%, 50%, 0.3)")
  })

  test("click on trigger should open picker", async () => {
    await I.clickTrigger()
    await I.seeColorPicker()
  })

  test("clicking trigger twice should close picker", async () => {
    await I.clickTrigger()
    await I.seeColorPicker()

    await I.clickTrigger()
    await I.dontSeeColorPicker()
    await I.seeTriggerIsFocused()
  })

  test("should close picker on Escape after opening with trigger", async () => {
    await I.clickTrigger()
    await I.seeColorPicker()

    await I.pressKey("Escape")
    await I.dontSeeColorPicker()
    await I.seeTriggerIsFocused()
  })

  test("should re-focus trigger on outside click", async () => {
    await I.clickTrigger()
    await I.seeColorPicker()
    await I.seeAreaThumbIsFocused()

    await I.clickOutside()
    await I.seeTriggerIsFocused()
  })

  test("opening the picker should focus area", async () => {
    await I.clickTrigger()
    await I.seeColorPicker()
    await I.seeAreaThumbIsFocused()
  })

  test("keyboard focus movement", async () => {
    await I.clickTrigger()
    await I.seeColorPicker()
    await I.seeAreaThumbIsFocused()

    await I.pressKey("Tab")
    await I.seeChannelThumbIsFocused("hue")

    await I.pressKey("Tab")
    await I.seeChannelThumbIsFocused("alpha")
  })

  test("[swatch] should set value on click swatch", async () => {
    await I.clickTrigger()
    await I.clickFirstSwatch()
    await I.seeHexInputHasValue(FIRST_SWATCH_VALUE)
  })

  test("[form] should reset value to initial on reset", async () => {
    await I.clickTrigger()

    await I.clickFirstSwatch()
    await I.clickOutside()

    await I.clickResetButton()
    await I.seeHexInputHasValue(INITIAL_VALUE)
  })

  // test.fixme("hsl channel inputs should work as expected", async ({ page, parts }) => {
  //   await parts.trigger.click()

  //   const hue = parts.channelInput("hue")
  //   const saturation = parts.channelInput("saturation")
  //   const lightness = parts.channelInput("lightness")
  //   const alpha = parts.channelInput("alpha").nth(1)

  //   await hue.fill("20")
  //   await page.keyboard.press("Enter")
  //   await expect(parts.valueText).toContainText("hsla(20, 100%, 50%, 1)")

  //   await saturation.fill("56")
  //   await page.keyboard.press("Enter")
  //   await expect(parts.valueText).toContainText("hsla(20, 56%, 50%, 1)")

  //   await lightness.fill("78")
  //   await page.keyboard.press("Enter")
  //   await expect(parts.valueText).toContainText("hsla(20, 56%, 78%, 1)")

  //   await alpha.fill("0.5")
  //   await page.keyboard.press("Enter")
  //   await expect(parts.valueText).toContainText("hsla(20, 56%, 78%, 0.5)")
  // })

  test("[slider] should change hue when clicking the hue bar", async () => {
    await I.clickTrigger()
    await I.clickChannelSlider("hue")
    await I.seeValueText("hsla(180, 100%, 50%, 1)")
  })

  test("[slider] should change alpha when clicking the alpha bar", async () => {
    await I.clickTrigger()
    await I.clickChannelSlider("alpha")
    await I.seeValueText("hsla(0, 100%, 50%, 0.5)")
  })

  test("[pointer] pointer up after area scrub should not close picker", async () => {
    await I.clickTrigger()
    await I.seeColorPicker()

    const area = await I.getAreaBounds()
    await I.dragAreaToPoint({
      x: area.x + area.width + 40,
      y: area.y + area.height + 40,
    })

    await I.seeColorPicker()
  })

  test("[rgba] arrow keys, Home and End should move the hue thumb", async () => {
    await I.clickControls()
    await I.controls.select("format", "rgba")
    await I.tabToHueThumb()

    await I.pressKey("ArrowRight", 3)
    await I.seeHexInputHasValue("#FF0D00")
    await I.pressKey("ArrowLeft")
    await I.seeChannelThumbValue("hue", "2")
    await I.pressKey("End")
    await I.seeChannelThumbValue("hue", "360")
    await I.pressKey("Home")
    await I.seeChannelThumbValue("hue", "0")
  })

  test("page keys should step the hue by its page size", async () => {
    await I.tabToHueThumb()
    await I.pressKey("PageUp", 2)
    await I.seeChannelThumbValue("hue", "30")
    await I.pressKey("PageDown")
    await I.seeChannelThumbValue("hue", "15")
  })

  test("stepping the hue after switching to hsba should keep the new saturation", async () => {
    await I.clickControls()
    await I.clickTrigger()
    const saturation = I.channelInput("saturation")
    await saturation.fill("60")
    await saturation.press("Enter")
    await I.channelThumb("hue").focus()
    await I.pressKey("Shift+ArrowRight", 2)
    await I.seeValueText("hsla(20, 60%, 50%, 1)")
    await I.pressKey("Escape")
    await I.controls.select("format", "hsba")
    await I.tabToHueThumb()
    await I.pressKey("ArrowRight")
    await I.waitForFrames()
    await saturation.press("Tab")
    await I.seeValueText("hsba(21, 75%, 80%, 1)")
  })

  test("[rgba] stepping the hue should preserve alpha", async () => {
    await I.clickControls()
    await I.controls.select("format", "rgba")
    await I.seeValueText("rgba(255, 0, 0, 1)")
    await expect(async () => {
      await I.typeInAlphaInput("0.555")
      await I.pressKey("Enter")
      await expect(I.page.getByTestId("value-text").first()).toContainText("0.555", { timeout: 500 })
    }).toPass()
    await I.tabToHueThumb()

    await I.pressKey("ArrowRight")
    await I.seeValueText("rgba(255, 4, 0, 0.555)")
  })

  test("[hsla] arrow keys should step the hue of a typed hex value", async () => {
    await I.type("#00FF00")
    await I.pressKey("Enter")
    await I.tabToHueThumb()

    await I.pressKey("ArrowRight")
    await I.seeChannelThumbValue("hue", "121")
  })
})

test.describe("color-picker / controlled hue slider keys", () => {
  test.skip(!!process.env.FRAMEWORK && process.env.FRAMEWORK !== "react", "React example")

  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel(page)
    await I.gotoInline()
  })

  test("should keep rounded hue steps until the next pointer edit", async () => {
    await I.controls.select("format", "rgba")
    await I.controls.select("valueMode", "hex")
    await I.seeChannelThumbValue("hue", "220.91")
    await I.channelThumb("hue").focus()
    await I.pressKey("ArrowRight", 10)
    await I.seeChannelThumbValue("hue", "231")
    await I.seeValueText("rgba(17, 20, 39, 1)")

    await I.pressKey("End")
    await I.seeChannelThumbValue("hue", "360")
    await I.clickHueStart()
    await I.seeChannelThumbValue("hue", "0")
    await I.seeValueText("rgba(39, 17, 17, 1)")
  })

  test("[hsla] should keep the thumb at zero when the parent refuses the change", async () => {
    await I.controls.select("valueMode", "fixed")
    await I.channelThumb("hue").press("End")
    await I.waitForFrames()
    await I.seeChannelThumbValue("hue", "0")
  })

  for (const [format, red, text] of [
    ["hsla", "hsla(0, 100%, 50%, 1)", "210° 50%"],
    ["hsba", "hsba(0, 100%, 100%, 1)", "210° 67%"],
    ["rgba", "rgba(255, 0, 0, 1)", "210° 67%"],
  ]) {
    test(`[${format}] should show the channel text after leaving the hex input`, async ({ page }) => {
      await I.controls.select("format", format)
      await I.seeValueText(red)
      await expect(async () => {
        await I.channelInput("hex").fill("#336699")
        await I.pressKey("Tab")
        await expect(page.getByTestId("channel-text")).toHaveText(text, { timeout: 500 })
      }).toPass()
      await expect(I.channelInput("hex")).toHaveValue("#336699")
    })
  }
})

test.describe("color-picker / disabled", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel(page)
    await I.gotoInline()
    await I.controls.bool("disabled")
  })

  test("[disabled] area thumb should expose aria-disabled", async () => {
    await I.seeAreaThumbIsDisabled()
  })

  test("[disabled] channel slider thumb should expose aria-disabled", async () => {
    await I.seeChannelThumbIsDisabled("hue")
  })
})

test.describe("color-picker / focus moved on value change", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel(page)
    await I.goto("/color-picker/focus-next-field")
  })

  test("should keep focus where onValueChange moved it", async () => {
    await I.clickTrigger()
    await I.clickSwatch(1)
    await I.waitForFrames()
    await I.seeElementIsFocused("next-field")
  })
})
