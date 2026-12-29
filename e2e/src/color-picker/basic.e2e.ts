import { ColorPickerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { addOutsideButton, pressOutsideButton, seeOutsideClicks } from "../../_utils"
import { ScrollLockModel } from "../../models/scroll-lock.model"

const INITIAL_VALUE = "#FF0000"
const PINK_VALUE = "#FFC0CB"
const FIRST_SWATCH_VALUE = "#F47373"

let I: ColorPickerModel

const controlAlpha = (page: Page) => page.locator("[data-color-picker-control] [data-channel=alpha]")

/** The example's value string, shown in the label */
function seeValueText(page: Page, text: string) {
  return expect(page.getByTestId("value-text").first()).toContainText(text)
}

/** Commits a value in the control's alpha input and types more in the same frame */
function commitAlphaThenType(page: Page, committed: string, typed: string) {
  return controlAlpha(page).evaluate(
    (input: HTMLInputElement, [committed, typed]) =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => {
          const type = (value: string) => {
            input.value = value
            input.dispatchEvent(new InputEvent("input", { bubbles: true }))
          }
          input.focus()
          type(committed)
          input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }))
          type(typed)
          resolve()
        }),
      ),
    [committed, typed],
  )
}

/** Clicks a swatch and types in the control's alpha input in the same frame */
function clickSwatchThenTypeInAlpha(page: Page, index: number, typed: string) {
  return page.evaluate(
    ([index, typed]) =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => {
          const swatches = document.querySelectorAll<HTMLElement>("[data-color-picker-swatch-trigger]")
          const input = document.querySelector<HTMLInputElement>("[data-color-picker-control] [data-channel=alpha]")!
          swatches[index as number].click()
          input.focus()
          input.value = typed as string
          input.dispatchEvent(new InputEvent("input", { bubbles: true }))
          resolve()
        }),
      ),
    [index, typed] as const,
  )
}

/** Simulates a browser that fires no blur when a focused input is removed */
function blockBlur(page: Page) {
  return page.evaluate(() => {
    const w = window as any
    w.__stopBlur = (event: Event) => event.stopImmediatePropagation()
    window.addEventListener("focusout", w.__stopBlur, true)
    window.addEventListener("blur", w.__stopBlur, true)
  })
}

function unblockBlur(page: Page) {
  return page.evaluate(() => {
    const w = window as any
    window.removeEventListener("focusout", w.__stopBlur, true)
    window.removeEventListener("blur", w.__stopBlur, true)
  })
}

test.describe("color-picker", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/basic")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("should mark the inputs and thumbs invalid", async ({ page, controls }) => {
    await expect(controlAlpha(page)).not.toHaveAttribute("aria-invalid")
    await controls.bool("invalid")
    await expect(controlAlpha(page)).toHaveAttribute("aria-invalid", "true")

    await I.clickTrigger()
    await I.seeContent()
    await expect(page.locator("[data-color-picker-area-thumb]")).toHaveAttribute("aria-invalid", "true")
    await expect(page.locator("[data-color-picker-channel-slider-thumb][data-channel=hue]")).toHaveAttribute(
      "aria-invalid",
      "true",
    )
  })

  test("[closed] typing the same native css colors switch show hex", async () => {
    await I.fillChannelInput("hex", "red")
    await I.pressKey("Enter")
    await I.clickOutside()
    await I.seeChannelInputValue("hex", INITIAL_VALUE)
  })

  test("[closed] typing different native css colors should update color", async () => {
    await I.fillChannelInput("hex", "pink")
    await I.pressKey("Enter")
    await I.clickOutside()
    await I.seeChannelInputValue("hex", PINK_VALUE)
  })

  test("[closed] typing in alpha should update color", async ({ page }) => {
    await I.fillChannelInput("alpha", "0.3", { within: "control" })
    await I.pressKey("Enter")
    await seeValueText(page, "hsla(0, 100%, 50%, 0.3)")
  })

  test("click on trigger should open picker", async () => {
    await I.clickTrigger()
    await I.seeContent()
  })

  test("clicking trigger twice should close picker", async () => {
    await I.clickTrigger()
    await I.seeContent()

    await I.clickTrigger()
    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })

  test("should close picker on Escape after opening with trigger", async () => {
    await I.clickTrigger()
    await I.seeContent()

    await I.pressKey("Escape")
    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })

  test("should re-focus trigger on outside click", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeAreaThumbIsFocused()

    await I.clickOutside()
    await I.seeTriggerIsFocused()
  })

  test("opening the picker should focus area", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeAreaThumbIsFocused()
  })

  test("keyboard focus movement", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeAreaThumbIsFocused()

    await I.pressKey("Tab")
    await I.seeChannelSliderThumbIsFocused("hue")

    await I.pressKey("Tab")
    await I.seeChannelSliderThumbIsFocused("alpha")
  })

  test("[swatch] should set value on click swatch", async () => {
    await I.clickTrigger()
    await I.clickSwatchTrigger()
    await I.seeChannelInputValue("hex", FIRST_SWATCH_VALUE)
  })

  test("[channel input] text typed after a swatch click is not overwritten", async ({ page, ui }) => {
    await I.clickTrigger()
    await clickSwatchThenTypeInAlpha(page, 0, "0.5")
    await ui.seeKeepsValue(controlAlpha(page), "0.5")
  })

  test("[channel input] text typed right after a commit is not overwritten", async ({ page, ui }) => {
    await commitAlphaThenType(page, "0.3", "0.35")
    await ui.seeKeepsValue(controlAlpha(page), "0.35")
  })

  test("[channel input] closing mid-edit without a blur leaves no stale text", async ({ page }) => {
    await I.clickTrigger()
    await I.fillChannelInput("alpha", "0.6", { within: "content" })

    await blockBlur(page)
    await I.clickTrigger()
    await I.dontSeeContent()
    await unblockBlur(page)

    await I.clickTrigger()
    await I.dragChannelSliderThumb({ channel: "alpha", at: 0.5 })
    await I.seeChannelInputValue("alpha", "0.5", { within: "control" })
  })

  test("[form] should reset value to initial on reset", async ({ ui }) => {
    await I.clickTrigger()

    await I.clickSwatchTrigger()
    await I.clickOutside()

    await ui.clickButton("Reset")
    await I.seeChannelInputValue("hex", INITIAL_VALUE)
  })

  test("[slider] should change hue when clicking the hue bar", async ({ page }) => {
    await I.clickTrigger()
    await I.clickChannelSliderTrack({ channel: "hue", at: 0.5 })
    await seeValueText(page, "hsla(180, 100%, 50%, 1)")
  })

  test("[slider] should change alpha when clicking the alpha bar", async ({ page }) => {
    await I.clickTrigger()
    await I.clickChannelSliderTrack({ channel: "alpha", at: 0.5 })
    await seeValueText(page, "hsla(0, 100%, 50%, 0.5)")
  })

  test("[pointer] pointer up after area scrub should not close picker", async () => {
    await I.clickTrigger()
    await I.seeContent()

    const area = await I.grabAreaBox()
    await I.dragAreaThumb({ x: area!.width + 40, y: area!.height + 40 })

    await I.seeContent()
  })
})

test.describe("color-picker / modal", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/basic")
    await addOutsideButton(page)
  })

  test("non-modal: a press outside closes the picker and reaches the page", async ({ page }) => {
    const lock = new ScrollLockModel({ page })

    await I.clickTrigger()
    await I.seeContent()
    await lock.dontSeeIsLocked()

    await pressOutsideButton(page)
    await I.dontSeeContent()
    await seeOutsideClicks(page, 1)
  })

  test("modal: locks scroll while open", async ({ page, controls }) => {
    const lock = new ScrollLockModel({ page })
    await controls.bool("modal", true)

    await I.clickTrigger()
    await I.seeContent()
    await lock.seeIsLocked()

    await I.pressKey("Escape")
    await I.dontSeeContent()
    await lock.dontSeeIsLocked()
  })

  test("modal: a press outside only closes the picker", async ({ page, controls }) => {
    await controls.bool("modal", true)

    await I.clickTrigger()
    await I.seeContent()

    await pressOutsideButton(page)
    await I.dontSeeContent()
    await seeOutsideClicks(page, 0)
    await I.seeTriggerIsFocused()
  })

  test("modal: the picker stays usable", async ({ controls }) => {
    await controls.bool("modal", true)

    await I.clickTrigger()
    await I.clickSwatchTrigger()
    await I.seeChannelInputValue("hex", FIRST_SWATCH_VALUE)
  })

  test("modal: the page is usable again after the picker closes", async ({ page, controls }) => {
    await controls.bool("modal", true)

    await I.clickTrigger()
    await I.pressKey("Escape")
    await I.dontSeeContent()

    await pressOutsideButton(page)
    await seeOutsideClicks(page, 1)
  })
})

test.describe("color-picker / disabled", () => {
  test.beforeEach(async ({ page, controls }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/inline")
    await controls.bool("disabled")
  })

  test("[disabled] area thumb should expose aria-disabled", async () => {
    await I.seeAreaThumbIsDisabled()
  })

  test("[disabled] channel slider thumb should expose aria-disabled", async () => {
    await I.seeChannelSliderThumbIsDisabled("hue")
  })
})

test.describe("color-picker / focus moved on value change", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/focus-next-field")
  })

  test("should keep focus where onValueChange moved it", async ({ ui }) => {
    await I.clickTrigger()
    await I.clickSwatchTrigger({ index: 1 })
    await ui.seeElementStaysFocused("next-field")
  })
})

test.describe("color-picker / rgba format", () => {
  test.beforeEach(async ({ page, controls }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/inline")
    await controls.select("format", "rgba")
  })

  test("arrow keys step the hue", async () => {
    await I.focusChannelSliderThumb("hue")
    await I.pressKey("ArrowRight", 30)
    await I.seeChannelSliderValue("hue", "30")
    await I.seeChannelInputValue("hex", "#FF8000", { within: "content" })
  })

  test("page keys step the hue by 15", async () => {
    await I.focusChannelSliderThumb("hue")
    await I.pressKey("PageUp", 2)
    await I.seeChannelSliderValue("hue", "30")
    await I.pressKey("PageDown")
    await I.seeChannelSliderValue("hue", "15")
  })

  test("Home and End reach the ends of the hue", async () => {
    await I.focusChannelSliderThumb("hue")
    await I.pressKey("End")
    await I.seeChannelSliderValue("hue", "360")
    await I.pressKey("Home")
    await I.seeChannelSliderValue("hue", "0")
  })

  test("a typed hex moves the hue thumb", async () => {
    await I.focusChannelSliderThumb("hue")
    await I.pressKey("ArrowRight", 10)
    await I.seeChannelSliderValue("hue", "10")
    await I.fillChannelInput("hex", "#00ff00", { within: "content" })
    await I.pressKey("Enter")
    await I.seeChannelSliderValue("hue", "120")
  })

  test("dragging the area to gray keeps the hue", async () => {
    await I.focusChannelSliderThumb("hue")
    await I.pressKey("PageUp", 13)
    await I.seeChannelSliderValue("hue", "195")
    const area = await I.grabAreaBox()
    await I.dragAreaThumb({ x: 1, y: area!.height / 2 })
    await I.seeChannelSliderValue("hue", "195")
  })
})
