import { expect, type Page } from "../../_test"
import type { controls as controlsFor } from "../../_utils"

export type Controls = ReturnType<typeof controlsFor>

export const input = (page: Page) => page.locator("[data-number-input-input]")

export async function allowNegatives(page: Page, controls: Controls) {
  await controls.num("min", "-1000")
  await expect
    .poll(async () => {
      await input(page).fill("")
      await input(page).focus()
      await page.keyboard.insertText("-")
      return input(page).inputValue()
    })
    .toBe("-")
  await input(page).fill("")
}
