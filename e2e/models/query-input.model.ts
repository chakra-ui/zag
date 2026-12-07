import { expect, type Page } from "@playwright/test"
import { a11y } from "../_utils"
import { Model } from "./model"

export class QueryInputModel extends Model {
  constructor(public page: Page) {
    super(page)
  }

  checkAccessibility() {
    return a11y(this.page, "[data-query-input-root]")
  }

  goto(url = "/query-input/basic") {
    return this.page.goto(url)
  }

  private get input() {
    return this.page.getByRole("combobox")
  }

  private get options() {
    return this.page.getByRole("option")
  }

  focusInput() {
    return this.input.click()
  }

  type(text: string) {
    return this.input.pressSequentially(text)
  }

  clickOption(label: string) {
    return this.options.filter({ hasText: label }).first().click()
  }

  clickClearTrigger() {
    return this.page.locator("[data-query-input-clear-trigger]").click()
  }

  async seeValue(value: string) {
    await expect(this.input).toHaveValue(value)
  }

  async seeInputIsFocused() {
    await expect(this.input).toBeFocused()
  }

  async seeOptions(labels: string[]) {
    await expect(this.page.locator("[data-query-input-item-text]")).toHaveText(labels)
  }

  async seeDropdown() {
    await expect(this.input).toHaveAttribute("aria-expanded", "true")
  }

  async dontSeeDropdown() {
    await expect(this.input).toHaveAttribute("aria-expanded", "false")
  }

  async seeHighlightedOption(label: string) {
    const option = this.options.filter({ hasText: label }).first()
    await expect(option).toHaveAttribute("data-highlighted", "")
    await expect(this.input).toHaveAttribute("aria-activedescendant", (await option.getAttribute("id"))!)
  }

  async dontSeeHighlightedOption() {
    await expect(this.input).not.toHaveAttribute("aria-activedescendant")
  }

  async seeToken(options: { text: string; type: string }) {
    const token = this.page.locator(`[data-query-input-token][data-type="${options.type}"]`, { hasText: options.text })
    await expect(token).toBeVisible()
  }

  async seeInvalidToken(text: string) {
    await expect(this.page.locator("[data-query-input-token][data-invalid]", { hasText: text })).toBeVisible()
    await expect(this.input).toHaveAttribute("aria-invalid", "true")
  }

  async seeSubmitted(value: string) {
    await expect(this.page.getByTestId("submitted")).toHaveText(value)
  }
}
