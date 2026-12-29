import { ColorPickerModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"

let I: ColorPickerModel

const controlAlpha = (page: Page) => page.locator("[data-color-picker-control] [data-channel=alpha]")

/** Commits a value in the control's alpha input and types more in the same frame */
function commitAlphaThenType(page: Page, options: { committed: string; typed: string }) {
  return controlAlpha(page).evaluate(
    (input: HTMLInputElement, { committed, typed }) =>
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
    options,
  )
}

/** Clicks the first swatch and types in the control's alpha input in the same frame */
function clickSwatchThenTypeInAlpha(page: Page, typed: string) {
  return page.evaluate(
    (typed) =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => {
          const swatch = document.querySelector<HTMLElement>("[data-color-picker-swatch-trigger]")!
          const input = document.querySelector<HTMLInputElement>("[data-color-picker-control] [data-channel=alpha]")!
          swatch.click()
          input.focus()
          input.value = typed
          input.dispatchEvent(new InputEvent("input", { bubbles: true }))
          resolve()
        }),
      ),
    typed,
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

test.describe("color-picker / typing", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/basic")
  })

  test("a color name sets the color and shows as hex", async () => {
    await I.fillChannelInput("hex", "pink")
    await I.pressKey("Enter")
    await I.seeChannelInputValue("hex", "#FFC0CB")
  })

  test("a name for the current color still shows as hex", async () => {
    await I.fillChannelInput("hex", "red")
    await I.pressKey("Enter")
    await I.seeChannelInputValue("hex", "#FF0000")
  })

  test("a short hex without the # works", async () => {
    await I.fillChannelInput("hex", "0f0")
    await I.pressKey("Enter")
    await I.seeChannelInputValue("hex", "#00FF00")
  })

  test("a pasted hex with spaces around it works", async () => {
    await I.focusChannelInput("hex", { within: "control" })
    await I.paste(" #00ff00 ")
    await I.pressKey("Enter")
    await I.seeChannelInputValue("hex", "#00FF00")
  })

  test("leaving the input commits the color", async () => {
    await I.fillChannelInput("hex", "#00ff00")
    await I.pressKey("Tab")
    await I.seeChannelInputValue("hex", "#00FF00")
  })

  test("text that isn't a color goes back on Enter", async () => {
    await I.fillChannelInput("hex", "nope")
    await I.pressKey("Enter")
    await I.seeChannelInputValue("hex", "#FF0000")
  })

  test("text that isn't a color goes back on blur", async () => {
    await I.fillChannelInput("hex", "nope")
    await I.clickOutside()
    await I.seeChannelInputValue("hex", "#FF0000")
  })

  test("a typed hex keeps the alpha", async () => {
    await I.fillChannelInput("alpha", "0.3", { within: "control" })
    await I.pressKey("Enter")

    await I.fillChannelInput("hex", "#00ff00")
    await I.pressKey("Enter")
    await I.seeChannelInputValue("hex", "#00FF00")
    await I.seeChannelInputValue("alpha", "0.3", { within: "control" })
  })

  test("text typed after a swatch click is not overwritten", async ({ page, ui }) => {
    await I.clickTrigger()
    await clickSwatchThenTypeInAlpha(page, "0.5")
    await ui.seeKeepsValue(controlAlpha(page), "0.5")
  })

  test("text typed right after a commit is not overwritten", async ({ page, ui }) => {
    await commitAlphaThenType(page, { committed: "0.3", typed: "0.35" })
    await ui.seeKeepsValue(controlAlpha(page), "0.35")
  })

  test("closing mid-edit without a blur leaves no stale text", async ({ page }) => {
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
})
