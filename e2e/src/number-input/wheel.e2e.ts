import { type Page, test } from "../../_test"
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

test.describe("number input / wheel", () => {
  test.beforeEach(async ({ page }) => {
    I = new NumberInputModel({ page })
    await page.goto("/number-input/basic")
  })

  test("should not step by default", async ({ page }) => {
    await I.fillInput("5")
    await wheelInput(page, -100)
    await I.seeInputValue("5")
  })

  test("should not step when the input isn't focused", async ({ page, controls, ui }) => {
    await controls.bool("allowMouseWheel")
    await I.fillInput("5")
    await I.blurInput()
    await page.mouse.move(0, 0)
    const box = await input(page).boundingBox()
    await page.mouse.move(box!.x + 20, box!.y + box!.height / 2)
    await page.mouse.wheel(0, -100)
    await ui.wait(100)
    await I.seeInputValue("5")
  })
})
