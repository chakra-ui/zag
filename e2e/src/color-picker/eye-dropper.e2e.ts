import { ColorPickerModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"

let I: ColorPickerModel

/** Replaces the browser's eye dropper, whose picker can't be driven by a test */
function mockEyeDropper(page: Page, options: { picks: string | null }) {
  return page.addInitScript(({ picks }) => {
    ;(window as any).EyeDropper = class {
      open() {
        return picks ? Promise.resolve({ sRGBHex: picks }) : Promise.reject(new DOMException("", "AbortError"))
      }
    }
  }, options)
}

test.describe("color-picker / eye dropper", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
  })

  test("sets the color picked from the screen", async ({ page }) => {
    await mockEyeDropper(page, { picks: "#00ff00" })
    await page.goto("/color-picker/input-only")
    await I.dontSeeEyeDropperIsUnsupported()

    await I.clickEyeDropperTrigger()
    await I.seeChannelInputValue("hex", "#00FF00")
    await I.seeValueText("rgba(0, 255, 0, 1)")
  })

  test("leaving without picking keeps the color", async ({ page }) => {
    await mockEyeDropper(page, { picks: null })
    await page.goto("/color-picker/input-only")
    await I.fillChannelInput("hex", "#0000ff")
    await I.pressKey("Enter")

    await I.clickEyeDropperTrigger()
    await I.seeValueText("rgba(0, 0, 255, 1)")
  })

  test("is disabled where the browser lacks it", async ({ page }) => {
    await page.addInitScript(() => {
      delete (window as any).EyeDropper
    })
    await page.goto("/color-picker/input-only")
    await I.seeEyeDropperIsUnsupported()
  })
})
