import { expect, type Page } from "@playwright/test"
import { a11y, getCaret } from "../_utils"
import { Model } from "./model"

export class PasswordInputModel extends Model {
  constructor(public page: Page) {
    super(page)
  }

  checkAccessibility() {
    return a11y(this.page)
  }

  goto(url = "/password-input/basic") {
    return this.page.goto(url)
  }

  get input() {
    return this.page.locator(`[data-scope=password-input][data-part=input]`)
  }

  get visibilityTrigger() {
    return this.page.locator("[data-scope=password-input][data-part=visibility-trigger]")
  }

  clickVisibilityTrigger = async () => {
    await this.visibilityTrigger.click()
  }

  /** Clicks the trigger with no pointer behind it, like a screen reader does */
  clickVisibilityTriggerVirtually = async () => {
    await this.visibilityTrigger.dispatchEvent("click")
  }

  pressVisibilityTriggerAndReleaseOutside = async () => {
    await this.visibilityTrigger.hover()
    await this.page.mouse.down()
    await this.page.mouse.move(0, 0)
    await this.page.mouse.up()
  }

  /** Records each `type` the input goes through. Call before `goto` */
  trackInputTypes = async () => {
    await this.page.addInitScript((selector) => {
      const types: string[] = []
      ;(window as any).__inputTypes = types
      const add = (type: string | null) => {
        if (type && type !== types.at(-1)) types.push(type)
      }
      new MutationObserver((records) => {
        const changes = records.filter(({ target }) => (target as Element).matches(selector))
        for (const { oldValue } of changes) add(oldValue)
        if (changes.length) add((changes[0].target as HTMLInputElement).type)
      }).observe(document, { subtree: true, attributeFilter: ["type"], attributeOldValue: true })
    }, "[data-scope=password-input][data-part=input]")
  }

  seeInputTypes = async (types: string[]) => {
    await expect.poll(() => this.page.evaluate(() => (window as any).__inputTypes)).toEqual(types)
  }

  typePassword = async (value: string) => {
    await this.input.pressSequentially(value)
  }

  submitForm = async () => {
    await this.page.getByRole("button", { name: "Submit" }).click()
  }

  resetForm = async () => {
    await this.page.getByRole("button", { name: "Reset" }).click()
  }

  seeSubmittedFields = async (names: string) => {
    await expect(this.page.getByRole("status")).toHaveText(`Submitted: ${names}`)
  }

  seeInputName = async (name: string) => {
    await expect(this.input).toHaveAccessibleName(name)
  }

  seeTypingAidsAreOff = async () => {
    await expect(this.input).toHaveAttribute("spellcheck", "false")
    await expect(this.input).toHaveAttribute("autocorrect", "off")
    await expect(this.input).toHaveAttribute("autocapitalize", /^(off|none)$/)
  }

  selectText = async ({ start, end }: { start: number; end: number }) => {
    await this.input.evaluate((el: HTMLInputElement, range) => el.setSelectionRange(range.start, range.end), {
      start,
      end,
    })
  }

  seeVisibilityTriggerIsDisabled = async () => {
    await expect(this.visibilityTrigger).toBeDisabled()
  }

  seeVisibilityTriggerIsFocused = async () => {
    await expect(this.visibilityTrigger).toBeFocused()
  }

  seeInputIsFocused = async () => {
    await expect(this.input).toBeFocused()
  }

  dontSeeInputIsFocused = async () => {
    await expect(this.input).not.toBeFocused()
  }

  seeInputAutocomplete = async (value: string) => {
    await expect(this.input).toHaveAttribute("autocomplete", value)
  }

  seeVisibilityTriggerLabel = async (label: string) => {
    await expect(this.visibilityTrigger).toHaveAttribute("aria-label", label)
    await expect(this.visibilityTrigger).not.toHaveAttribute("aria-expanded")
  }

  canSeePassword = async () => {
    await expect(this.input).toHaveAttribute("type", "text")
  }

  cantSeePassword = async () => {
    await expect(this.input).toHaveAttribute("type", "password")
  }

  caretIsAt = async (start: number, end = start) => {
    const caret = await getCaret(this.input)
    expect(caret.start).toBe(start)
    expect(caret.end).toBe(end)
  }
}
