import { expect, type Locator, type Page } from "@playwright/test"
import { a11y, repeat } from "../_utils"
import { Model } from "./model"

export class PaginationModel extends Model {
  constructor(public page: Page) {
    super(page)
  }

  checkAccessibility() {
    return a11y(this.page)
  }

  goto(url = "/pagination/basic") {
    return this.page.goto(url)
  }

  getItem = (text: string) => {
    return this.page.locator(`[data-testid=item-${text}]`)
  }

  get nextTrigger() {
    return this.page.locator("[data-pagination-next-trigger]")
  }

  get previousTrigger() {
    return this.page.locator("[data-pagination-previous-trigger]")
  }

  get output() {
    return this.page.getByTestId("output")
  }

  clickItem = async (text: string) => {
    await this.getItem(text).click()
  }

  seeItemIsCurrent = async (text: string) => {
    await expect(this.getItem(text)).toHaveAttribute("aria-current", "page")
  }

  seeItemIsSelected = async (text: string) => {
    await expect(this.getItem(text)).toHaveAttribute("data-selected")
  }

  clickNext = async (times = 1) => {
    await repeat(times, () => this.nextTrigger.click())
  }

  clickPrev = async (times = 1) => {
    await repeat(times, () => this.previousTrigger.click())
  }

  seeOutputContains = async (text: string) => {
    await expect(this.output).toContainText(text)
  }

  get root() {
    return this.page.getByRole("navigation", { name: "pagination" })
  }

  get firstTrigger() {
    return this.page.locator("[data-pagination-first-trigger]")
  }

  get lastTrigger() {
    return this.page.locator("[data-pagination-last-trigger]")
  }

  get entries() {
    return this.root.getByRole("listitem")
  }

  get ellipses() {
    return this.page.locator("[data-pagination-ellipsis]")
  }

  pageItem = (page: number) => {
    return this.root.locator(`[data-pagination-item][data-index="${page}"]`)
  }

  focusPage = async (page: number) => {
    await this.pageItem(page).focus()
  }

  focusNext = async () => {
    await this.nextTrigger.focus()
  }

  focusPrev = async () => {
    await this.previousTrigger.focus()
  }

  seeCurrentPage = async (page: number) => {
    await expect(this.pageItem(page)).toHaveAttribute("aria-current", "page")
  }

  seePageIsFocused = async (page: number) => {
    await expect(this.pageItem(page)).toBeFocused()
  }

  seeFocused = async (locator: Locator) => {
    await expect(locator).toBeFocused()
  }

  seeTriggerDisabled = async (locator: Locator) => {
    await expect(locator).toHaveAttribute("aria-disabled", "true")
    await expect(locator).toHaveAttribute("data-disabled")
    await expect(locator).not.toHaveAttribute("disabled")
  }

  seeTriggerEnabled = async (locator: Locator) => {
    await expect(locator).not.toHaveAttribute("aria-disabled")
  }

  seeEntryCount = async (count: number) => {
    await expect(this.entries).toHaveCount(count)
  }

  seeEllipsesHidden = async () => {
    await expect(this.ellipses.first()).toHaveAttribute("aria-hidden", "true")
  }

  seeHref = async (locator: Locator, href: string) => {
    await expect(locator).toHaveAttribute("href", href)
  }

  dontSeeHref = async (locator: Locator) => {
    await expect(locator).not.toHaveAttribute("href")
  }
}
