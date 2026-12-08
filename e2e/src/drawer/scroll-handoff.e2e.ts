import { DrawerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { realTouchSwipe } from "../../_utils"

const content = (page: Page) => page.locator("[data-drawer-content]")
const scrollable = (page: Page) => page.getByTestId("scrollable")
const grabListScrollTop = (page: Page) => scrollable(page).evaluate((el) => el.scrollTop)

let I: DrawerModel

test.describe("drawer / scroll handoff", () => {
  test.beforeEach(async ({ page, ui }) => {
    I = new DrawerModel({ page })
    await page.goto("/drawer/basic")
    await I.clickTrigger()
    await I.seeContent()
    await ui.waitForAnimations(content(page))
  })

  test("a pull on a scrolled list scrolls it back and keeps the drawer open", async ({ page }) => {
    await scrollable(page).evaluate((el) => {
      el.scrollTop += 300
    })
    await realTouchSwipe(page, scrollable(page), "down", 120)
    expect(await grabListScrollTop(page)).toBeLessThan(300)
    await I.seeContent()
  })

  test("a pull on the list at its top closes the drawer", async ({ page, ui }) => {
    // past half the drawer, so it closes by distance however fast the release reads
    await realTouchSwipe(page, scrollable(page), "down", 420, { from: "edge" })
    await ui.seeDataAttr(content(page), "state", "closed")
    await I.dontSeeContent()
  })

  test("a push up on the list at its top scrolls it", async ({ page }) => {
    await realTouchSwipe(page, scrollable(page), "up", 200)
    expect(await grabListScrollTop(page)).toBeGreaterThan(0)
    await I.seeContent()
  })
})
