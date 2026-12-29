import type { Locator } from "@playwright/test"
import { expect } from "../../_test"

type Field = HTMLInputElement | HTMLTextAreaElement

/** Writes the value like an app does, without an input event */
export const setValueFromCode = (field: Locator, value: string) =>
  field.evaluate((el: Field, next) => {
    el.value = next
  }, value)

/** All of the text is visible: nothing is cut off or left to scroll to */
export async function seeTextFits(field: Locator) {
  await expect
    .poll(() => field.evaluate((el) => el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth))
    .toBe(true)
}
