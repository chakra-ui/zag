import { expect, type Page } from "@playwright/test"
import { Model } from "./model"

export class AutoresizeModel extends Model {
  constructor(public page: Page) {
    super(page)
  }

  async goto(url = "/autoresize/basic") {
    await this.page.goto(url, { waitUntil: "networkidle" })
    await this.textarea.waitFor({ state: "visible" })
  }

  get textarea() {
    return this.page.locator("textarea").first()
  }

  get clearButton() {
    return this.page.getByRole("button", { name: /clear/i })
  }

  get valueOutput() {
    return this.page.getByTestId("value")
  }

  async focusTextarea() {
    await this.textarea.click()
    await expect(this.textarea).toBeFocused()
  }

  async typeInTextarea(value: string) {
    await this.focusTextarea()
    await this.page.keyboard.type(value)
  }

  async pasteInTextarea(value: string) {
    await this.focusTextarea()
    await this.page.evaluate((text) => navigator.clipboard.writeText(text), value)
    await this.page.keyboard.press("ControlOrMeta+v")
  }

  clear() {
    return this.clearButton.click()
  }

  getTextareaHeight() {
    return this.textarea.evaluate((el) => el.getBoundingClientRect().height)
  }

  seeTextareaHasValue(value: string) {
    return expect(this.textarea).toHaveValue(value)
  }

  async seeStateValue(value: string) {
    await expect(this.valueOutput).toHaveText(JSON.stringify(value))
  }

  get scrollArea() {
    return this.page.getByRole("region", { name: "Scroll area" })
  }

  getTextareaByLabel(label: string) {
    return this.page.getByRole("textbox", { name: label })
  }

  getHeight(label: string) {
    return this.getTextareaByLabel(label).evaluate((el) => el.getBoundingClientRect().height)
  }

  async typeInto({ label, value }: { label: string; value: string }) {
    await this.getTextareaByLabel(label).focus()
    await this.page.keyboard.type(value)
  }

  async clearTextarea(label: string) {
    await this.getTextareaByLabel(label).focus()
    await this.pressKey("ControlOrMeta+a")
    await this.pressKey("Backspace")
  }

  /** Typing at the start keeps the caret in view, so the browser doesn't scroll to it and hide a jump */
  async moveCaretToStart(label: string) {
    await this.getTextareaByLabel(label).evaluate((el: HTMLTextAreaElement) => el.setSelectionRange(0, 0))
  }

  reset() {
    return this.page.getByRole("button", { name: "Reset" }).click()
  }

  async scrollToBottom() {
    await this.scrollArea.evaluate((el) => el.scrollTo({ top: el.scrollHeight, behavior: "instant" }))
  }

  getScrollTop() {
    return this.scrollArea.evaluate((el) => el.scrollTop)
  }

  async seeScrollTopAtLeast(value: number) {
    await this.page.waitForTimeout(100)
    expect(await this.getScrollTop()).toBeGreaterThanOrEqual(value)
  }

  async seeHeight({ label, height }: { label: string; height: number }) {
    await expect.poll(() => this.getHeight(label)).toBe(height)
  }

  async seeScrollsInside(label: string) {
    const overflows = await this.getTextareaByLabel(label).evaluate(
      (el) => el.scrollHeight > el.clientHeight && getComputedStyle(el).overflowY !== "hidden",
    )
    expect(overflows).toBe(true)
  }

  async seeTextareaGrew(fromHeight: number, minDelta = 5) {
    await expect.poll(async () => this.getTextareaHeight(), { timeout: 5_000 }).toBeGreaterThan(fromHeight + minDelta)
  }
}
