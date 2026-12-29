import { PaginationModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: PaginationModel

test.describe("pagination / links", () => {
  test.beforeEach(async ({ page }) => {
    I = new PaginationModel({ page })
    await page.goto("/pagination/links")
  })

  test("pages and steps are links to their pages", async () => {
    await I.seeItemHref(2, "?page=2")
    await I.seeTriggerHref("next", "?page=2")
  })

  test("a step at an end has no href and is disabled", async () => {
    await I.dontSeeTriggerHref("previous")
    await I.seeTriggerIsDisabled("previous")
  })

  test("pressing a link follows it", async ({ page }) => {
    await I.clickItem(3)
    await expect(page).toHaveURL(/\?page=3/)
    await I.seeItemIsCurrent(3)
  })

  test("Next onto the last page goes there, not past it", async ({ page }) => {
    await page.goto("/pagination/links?page=19")
    await I.clickTrigger("next")
    await expect(page).toHaveURL(/\?page=20/)
    await I.seeItemIsCurrent(20)
    await I.dontSeeTriggerHref("next")
  })

  test("a step at an end stays focusable", async ({ page }) => {
    const previous = page.locator("[data-pagination-previous-trigger]")
    await previous.focus()
    await expect(previous).toBeFocused()
  })

  test("a modifier click leaves the current page", async ({ page }) => {
    const popup = page.context().waitForEvent("page")
    await page.locator('[data-pagination-item][data-index="3"]').click({ modifiers: ["ControlOrMeta"] })
    await popup
    await I.seeItemIsCurrent(1)
    await expect(page).not.toHaveURL(/\?page=3/)
  })
})
