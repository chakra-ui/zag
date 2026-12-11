import { PaginationModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../_test"

// The output is pretty-printed JSON; compare without whitespace
const seeOutputContains = (page: Page, text: string) =>
  expect.poll(async () => (await page.getByTestId("output").textContent())?.replace(/\s/g, "")).toContain(text)

let I: PaginationModel

test.beforeEach(async ({ page }) => {
  I = new PaginationModel({ page })
  await page.goto("/pagination/basic")
})

test("should have no accessibility violation", async () => {
  await I.checkAccessibility()
})

test("should update page when item is clicked", async () => {
  await I.clickItem(2)
  await I.seeItemIsCurrent(2)
  await I.clickItem(5)
  await I.seeItemIsCurrent(5)
})

test("should update page when next button is clicked", async () => {
  await I.clickTrigger("next")
  await I.seeItemIsCurrent(2)
  await I.clickTrigger("next")
  await I.clickTrigger("next")
  await I.clickTrigger("next")
  await I.clickItem(5)
  await I.seeItemIsCurrent(5)
})

test("should update page when prev button is clicked", async () => {
  await I.clickTrigger("next")
  await I.clickTrigger("next")
  await I.clickTrigger("next")
  await I.clickTrigger("next")
  await I.seeItemIsCurrent(5)
  await I.clickTrigger("next")
  await I.clickTrigger("previous")
  await I.seeItemIsCurrent(5)
  await I.clickTrigger("previous")
  await I.clickTrigger("previous")
  await I.clickTrigger("previous")
  await I.seeItemIsCurrent(2)
})

test("should call onChange when item is clicked", async ({ page }) => {
  await I.clickItem(2)
  await seeOutputContains(page, `"page":2`)
})

test("should call onChange when next button is clicked", async ({ page }) => {
  await I.clickTrigger("next")
  await seeOutputContains(page, `"page":2`)
})

test("should call onChange when prev button is clicked", async ({ page }) => {
  await I.clickItem(5)
  await I.clickTrigger("previous")
  await seeOutputContains(page, `"page":4`)
})

test("should be a named navigation landmark", async ({ page }) => {
  await expect(page.getByRole("navigation", { name: "pagination" })).toBeVisible()
})

test("should report the reason in onPageChange", async ({ page }) => {
  await I.clickTrigger("next")
  await seeOutputContains(page, `"reason":"next-trigger"`)
  await I.clickItem(4)
  await seeOutputContains(page, `"reason":"item-click"`)
})

test("should hide ellipses from screen readers", async () => {
  await I.seeEllipsesAreHidden()
})

test("should keep the same number of entries on every page", async () => {
  await I.seeNumberOfEntries(7)
  await I.clickItem(5)
  await I.seeNumberOfEntries(7)
  await I.clickItem(100)
  await I.seeNumberOfEntries(7)
})

test("should show the page instead of an ellipsis for a gap of one page", async () => {
  await I.clickItem(4)
  await I.seeItem(2)
  await I.seeNumberOfEllipses(1)
})

test.describe("pagination / keyboard", () => {
  test("Enter on a focused page goes to that page", async () => {
    await I.focusItem(3)
    await I.pressKey("Enter")
    await I.seeItemIsCurrent(3)
  })

  test("Space on a focused page goes to that page", async () => {
    await I.focusItem(3)
    await I.pressKey(" ")
    await I.seeItemIsCurrent(3)
  })

  test("pressing a page keeps focus on it as the range moves", async () => {
    await I.focusItem(5)
    await I.pressKey("Enter")
    await I.seeItemIsCurrent(5)
    await I.seeItemIsFocused(5)
  })

  test("Previous at the first page stays focusable and does nothing", async () => {
    await I.seeTriggerIsDisabled("previous")
    await I.focusTrigger("previous")
    await I.pressKey("Enter")
    await I.seeTriggerIsFocused("previous")
    await I.seeItemIsCurrent(1)
  })

  test("pressing Previous onto the first page keeps focus on it", async () => {
    await I.clickItem(2)
    await I.focusTrigger("previous")
    await I.pressKey("Enter")
    await I.seeItemIsCurrent(1)
    await I.seeTriggerIsFocused("previous")
    await I.seeTriggerIsDisabled("previous")
  })

  test("pressing Next onto the last page keeps focus on it", async () => {
    await I.clickItem(100)
    await I.clickTrigger("previous")
    await I.focusTrigger("next")
    await I.pressKey("Enter")
    await I.seeItemIsCurrent(100)
    await I.seeTriggerIsFocused("next")
    await I.seeTriggerIsDisabled("next")
  })
})

test.describe("pagination / first and last", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/pagination/first-last")
  })

  test("Last goes to the last page and disables Next and Last", async () => {
    await I.clickTrigger("last")
    await I.seeItemIsCurrent(50)
    await I.seeTriggerIsDisabled("next")
    await I.seeTriggerIsDisabled("last")
  })

  test("First goes to the first page and disables Previous and First", async () => {
    await I.clickTrigger("first")
    await I.seeItemIsCurrent(1)
    await I.seeTriggerIsDisabled("previous")
    await I.seeTriggerIsDisabled("first")
    await I.dontSeeTriggerIsDisabled("next")
  })
})

test.describe("pagination / links", () => {
  test.beforeEach(async ({ page }) => {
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
