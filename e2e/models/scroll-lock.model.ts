import { expect, type Page } from "@playwright/test"
import { Model } from "./model"

export class ScrollLockModel extends Model {
  constructor(public page: Page) {
    super(page)
  }

  gotoHtmlScroller() {
    return this.page.goto("/scroll-lock/html-scroller")
  }

  clickTrigger() {
    return this.page.getByTestId("dialog-trigger").click()
  }

  clickClose() {
    return this.page.getByTestId("dialog-close").click()
  }

  async seeZagLockEventually() {
    await expect(this.page.locator("body")).toHaveAttribute("data-scroll-lock", "")
  }

  async seeNoZagLockEventually() {
    await expect(this.page.locator("body")).not.toHaveAttribute("data-scroll-lock", "")
  }

  isHtmlLocked() {
    return this.page.evaluate(() => document.documentElement.style.overflow === "hidden")
  }

  isBodyLocked() {
    return this.page.evaluate(() => document.body.style.overflow === "hidden")
  }

  /** App-shell layout: the page scrolls inside an element, not the document */
  async gotoAppShellDialog() {
    await this.page.goto("/dialog/basic")
    await expect(this.page.locator("[data-dialog-trigger]")).toBeVisible()
    await this.page.locator("main").evaluate((main) => {
      const scroller = document.createElement("div")
      scroller.setAttribute("data-page-scroller", "")
      scroller.style.cssText = "height: 300px; width: 300px; overflow: auto"
      scroller.innerHTML = '<div style="height: 3000px"></div>'
      main.append(scroller)
    })
  }

  get pageScroller() {
    return this.page.locator("[data-page-scroller]")
  }

  openDialog() {
    return this.page.locator("[data-dialog-trigger]").click()
  }

  async wheelOverPage() {
    const box = await this.pageScroller.boundingBox()
    await this.page.mouse.move(box!.x + 40, box!.y + box!.height - 40)
    await this.page.mouse.wheel(0, 300)
  }

  pageScrollTop() {
    return this.pageScroller.evaluate((el) => el.scrollTop)
  }

  resetPageScroll() {
    return this.pageScroller.evaluate((el) => (el.scrollTop = 0))
  }
}
