import { expect, type Page } from "@playwright/test"
import { Model } from "./model"

export class TagsInputModel extends Model {
  constructor(public page: Page) {
    super(page)
  }

  goto(url = "/tags-input/basic") {
    return this.page.goto(url)
  }

  private get input() {
    return this.page.locator("[data-testid=input]")
  }

  private get label() {
    return this.page.locator("[data-scope=tags-input][data-part=label]")
  }

  get clearTrigger() {
    return this.page.locator("[data-part=clear-trigger]")
  }

  getTagElements() {
    return this.page.locator("[data-part=item]")
  }

  getTag(value: string) {
    return this.page.locator(`[data-testid=${value.toLowerCase()}-tag]`)
  }

  getTagClose(value: string) {
    return this.page.locator(`[data-testid=${value.toLowerCase()}-close-button]`)
  }

  getTagInput(value: string) {
    return this.page.locator(`[data-testid=${value.toLowerCase()}-input]`)
  }

  getControl() {
    return this.page.locator(`[data-scope=tags-input][data-part=control]`)
  }

  async paste(value: string) {
    await this.input.focus()
    await this.page.evaluate((value) => navigator.clipboard.writeText(value), value)
    await this.page.keyboard.press("ControlOrMeta+V")
  }

  async addTag(value: string) {
    await this.input.pressSequentially(value)
    await this.page.keyboard.press("Enter")
    await this.seeInputHasValue("")
    await this.seeInputIsFocused()
  }

  async editTag(value: string) {
    await this.type(value)
    await this.page.keyboard.press("Enter")
    await this.seeInputIsFocused()
  }

  async clickControl() {
    await this.getControl().click()
  }

  clickTag(value: string) {
    return this.getTag(value).click()
  }

  focusInput() {
    return this.input.focus()
  }

  deleteLastTag() {
    return this.pressKey("Backspace", 2)
  }

  doubleClickTag(value: string) {
    return this.getTag(value).dblclick()
  }

  clickOutside() {
    return this.page.click("body", { force: true })
  }

  clickTagClose(value: string) {
    return this.getTagClose(value).click({ force: true })
  }

  clickClearTrigger() {
    return this.clearTrigger.click({ force: true })
  }

  async seeTagIsHighlighted(value: string) {
    await expect(this.getTag(value)).toHaveAttribute("data-highlighted", "")
  }

  async seeTag(value: string) {
    await expect(this.getTag(value)).toBeVisible()
  }

  async seeNoTags() {
    return expect(this.getTagElements()).toHaveCount(0)
  }

  async dontSeeTag(value: string) {
    await expect(this.getTag(value)).toBeHidden()
  }

  async seeInputIsFocused() {
    await expect(this.input).toBeFocused()
  }

  async seeLabelHasAttribute(name: string) {
    await expect(this.label).toHaveAttribute(name, "")
  }

  async dontSeeLabelHasAttribute(name: string) {
    await expect(this.label).not.toHaveAttribute(name)
  }

  async seeInputHasAttribute(name: string) {
    await expect(this.input).toHaveAttribute(name, "")
  }

  async dontSeeInputHasAttribute(name: string) {
    await expect(this.input).not.toHaveAttribute(name)
  }

  async seeInputHasValue(value: string) {
    await expect(this.input).toHaveValue(value)
  }

  async seeTagInputIsFocused(value: string) {
    await expect(this.getTagInput(value)).toBeFocused()
  }

  async dontSeeTagInput(value: string) {
    await expect(this.getTagInput(value)).toBeHidden()
  }

  async seeTagInputHasValue(value: string) {
    await expect(this.getTagInput(value)).toHaveValue(value)
  }

  async seeNoHighlightedTag() {
    await expect(this.page.locator("[data-part=item-preview][data-highlighted]")).toHaveCount(0)
  }

  async seeClearTriggerIsFocused() {
    await expect(this.clearTrigger).toBeFocused()
  }
}
