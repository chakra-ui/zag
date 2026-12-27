import { expect, test, type Page } from "./_test"
import { clickControls, controls } from "./_utils"

const scrollbar = (page: Page, orientation: string) =>
  page.locator(`[data-scope=scroll-area][data-part=scrollbar][data-orientation=${orientation}]`)
const thumb = (page: Page, orientation: string) =>
  page.locator(`[data-scope=scroll-area][data-part=thumb][data-orientation=${orientation}]`)

test("dragging the vertical thumb only marks the vertical axis", async ({ page }) => {
  await page.goto("/scroll-area/basic")

  const box = (await thumb(page, "vertical").boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()

  await expect(thumb(page, "vertical")).toHaveAttribute("data-dragging", "")
  await expect(scrollbar(page, "vertical")).toHaveAttribute("data-dragging", "")
  await expect(thumb(page, "horizontal")).not.toHaveAttribute("data-dragging")
  await expect(scrollbar(page, "horizontal")).not.toHaveAttribute("data-dragging")
})

test("scrolling down only marks the vertical axis", async ({ page }) => {
  await page.goto("/scroll-area/basic")

  await thumb(page, "vertical").hover()
  await page.mouse.wheel(0, 100)

  await expect(thumb(page, "vertical")).toHaveAttribute("data-scrolling", "")
  await expect(scrollbar(page, "vertical")).toHaveAttribute("data-scrolling", "")
  await expect(thumb(page, "horizontal")).not.toHaveAttribute("data-scrolling")
  await expect(scrollbar(page, "horizontal")).not.toHaveAttribute("data-scrolling")
})

test("wheeling over the horizontal scrollbar scrolls from the start in rtl", async ({ page }) => {
  await page.goto("/scroll-area/basic")
  await clickControls(page)
  await controls(page).select("dir", "rtl")

  const viewport = page.locator("[data-scope=scroll-area][data-part=viewport]")
  await expect(viewport).toHaveCSS("direction", "rtl")

  await thumb(page, "horizontal").hover()
  await page.mouse.wheel(-60, 0)
  await expect(viewport).toHaveJSProperty("scrollLeft", -60)

  await page.mouse.wheel(60, 0)
  await expect(viewport).toHaveJSProperty("scrollLeft", 0)
})
