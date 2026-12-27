import { expect, type Page } from "@playwright/test"
import { a11y, testid } from "../_utils"
import { Model } from "./model"

export class TooltipModel extends Model {
  constructor(public page: Page) {
    super(page)
  }

  checkAccessibility() {
    return a11y(this.page, "main")
  }

  goto(url = "/tooltip/basic") {
    return this.page.goto(url)
  }

  private getTrigger(id: string) {
    return this.page.locator(testid(id + "-trigger"))
  }

  private getRowTrigger(row: string) {
    return this.page.getByRole("row", { name: row }).getByRole("button")
  }

  private getContent(id: string) {
    return this.page.locator(testid(id + "-tooltip"))
  }

  wait = async (ms: number) => {
    await this.page.waitForTimeout(ms)
  }

  hoverTrigger = async (id: string, opts: { wait?: boolean } = {}) => {
    const { wait = true } = opts
    await this.getTrigger(id).hover()
    if (wait) await this.wait(1000)
  }

  moveWithinTrigger = async (id: string) => {
    await this.getTrigger(id).hover({ position: { x: 4, y: 4 } })
  }

  clickTrigger = async (id: string) => {
    await this.getTrigger(id).click()
  }

  // Needs `page.clock.install()`
  skipOpenDelay = async () => {
    await this.page.clock.runFor(1000)
  }

  hoverRowTrigger = async (row: string, position?: { x: number; y: number }) => {
    await this.getRowTrigger(row).hover({ position })
  }

  seeTooltip = async (text: string) => {
    await expect(this.page.getByRole("tooltip")).toContainText(text)
  }

  dontSeeTooltip = async () => {
    await expect(this.page.getByRole("tooltip")).toBeHidden()
  }

  hoverOutside = async () => {
    await this.page.mouse.move(0, 0)
  }

  seeContent = async (id: string) => {
    await expect(this.getContent(id)).toBeVisible()
  }

  dontSeeContent = async (id: string) => {
    await expect(this.getContent(id)).not.toBeVisible()
  }

  focusPage = async () => {
    await this.page.locator("main").click()
  }

  pointerdownTrigger = async (id: string) => {
    await this.getTrigger(id).dispatchEvent("pointerdown", { button: 0 })
  }

  seeTriggerDescription = async (id: string, description: string) => {
    await expect(this.getTrigger(id)).toHaveAccessibleDescription(description)
  }

  seeTriggerIsFocused = async (id: string) => {
    await expect(this.getTrigger(id)).toBeFocused()
  }
}
