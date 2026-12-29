import { expect, type Page, test } from "../../_test"
import { NumberInputModel } from "@zag-js/testing/playwright"
import { input } from "./_utils"

let I: NumberInputModel

async function wheelInput(
  page: Page,
  deltaY: number,
  options: { ctrl?: boolean; shift?: boolean; deltaX?: number } = {},
) {
  await I.focusInput()
  const key = options.ctrl ? "Control" : options.shift ? "Shift" : null
  if (key) await page.keyboard.down(key)
  await I.wheelInput({ deltaX: options.deltaX ?? 0, deltaY })
  if (key) await page.keyboard.up(key)
  await page.waitForTimeout(100)
}

/** Whether a horizontal scroll over the input is left for the page to handle */
async function seeHorizontalScrollIsNotBlocked(page: Page) {
  await I.focusInput()
  const prevented = await input(page).evaluate((el) => {
    const event = new WheelEvent("wheel", { deltaX: 100, deltaY: 1, bubbles: true, cancelable: true })
    el.dispatchEvent(event)
    return event.defaultPrevented
  })
  expect(prevented).toBe(false)
}

test.describe("number input / allow mouse wheel", () => {
  test.beforeEach(async ({ page, controls }) => {
    I = new NumberInputModel({ page })
    await page.goto("/number-input/basic")
    await controls.bool("allowMouseWheel")
    await I.fillInput("5")
  })

  test("should step on a vertical scroll", async ({ page }) => {
    await wheelInput(page, -100)
    await I.seeInputValue("6")
  })

  test("should step by the large step with shift", async ({ page }) => {
    await wheelInput(page, -100, { shift: true })
    await I.seeInputValue("15")
  })

  test("should step by the large step when the browser turns shift + wheel sideways", async ({ page }) => {
    await wheelInput(page, 0, { shift: true, deltaX: -100 })
    await I.seeInputValue("15")
  })

  test("should let the page scroll sideways", async ({ page }) => {
    await wheelInput(page, 0, { deltaX: 100 })
    await I.seeInputValue("5")
    await seeHorizontalScrollIsNotBlocked(page)
  })

  test("should ignore a pinch-zoom", async ({ page }) => {
    await wheelInput(page, -100, { ctrl: true })
    await I.seeInputValue("5")
  })

  test("should not step a read-only field", async ({ page, controls }) => {
    await controls.bool("readOnly")
    await wheelInput(page, -100)
    await I.seeInputValue("5")
  })
})
