import { expect } from "@playwright/test"
import { test } from "./_test"
import { PaginationModel } from "./models/pagination.model"

let I: PaginationModel

test.beforeEach(async ({ page }) => {
  I = new PaginationModel(page)
  await I.goto()
})

test("should have no accessibility violation", async () => {
  await I.checkAccessibility()
})

test("should update page when item is clicked", async () => {
  await I.clickItem("2")
  await I.seeItemIsCurrent("2")
  await I.clickItem("5")
  await I.seeItemIsSelected("5")
})

test("should update page when next button is clicked", async () => {
  await I.clickNext()
  await I.seeItemIsCurrent("2")
  await I.clickNext(3)
  await I.clickItem("5")
  await I.seeItemIsSelected("5")
})

test("should update page when prev button is clicked", async () => {
  await I.clickNext(4)
  await I.seeItemIsSelected("5")
  await I.clickNext()
  await I.clickPrev()
  await I.seeItemIsSelected("5")
  await I.clickPrev(3)
  await I.seeItemIsCurrent("2")
})

test("should call onChange when item is clicked", async () => {
  await I.clickItem("2")
  await I.seeOutputContains(`"page":2`)
})

test("should call onChange when next button is clicked", async () => {
  await I.clickNext()
  await I.seeOutputContains(`"page":2`)
})

test("should call onChange when prev button is clicked", async () => {
  await I.clickItem("5")
  await I.clickPrev()
  await I.seeOutputContains(`"page":4`)
})

test("should be a named navigation landmark", async () => {
  await expect(I.root).toBeVisible()
})

test("should report the reason in onPageChange", async () => {
  await I.clickNext()
  await I.seeOutputContains(`"reason":"next-trigger"`)
  await I.clickItem("4")
  await I.seeOutputContains(`"reason":"item-click"`)
})

test("should hide ellipses from screen readers", async () => {
  await I.seeEllipsesHidden()
})

test("should keep the same number of entries on every page", async () => {
  await I.seeEntryCount(9)
  await I.clickItem("5")
  await I.seeEntryCount(9)
  await I.clickItem("100")
  await I.seeEntryCount(9)
})

test("should show the page instead of an ellipsis for a gap of one page", async () => {
  await I.clickItem("4")
  await expect(I.pageItem(2)).toBeVisible()
  await expect(I.ellipses).toHaveCount(1)
})

test.describe("pagination / keyboard", () => {
  test("Enter on a focused page goes to that page", async () => {
    await I.focusPage(3)
    await I.pressKey("Enter")
    await I.seeCurrentPage(3)
  })

  test("Space on a focused page goes to that page", async () => {
    await I.focusPage(3)
    await I.pressKey(" ")
    await I.seeCurrentPage(3)
  })

  test("pressing a page keeps focus on it as the range moves", async () => {
    await I.focusPage(5)
    await I.pressKey("Enter")
    await I.seeCurrentPage(5)
    await I.seePageIsFocused(5)
  })

  test("Previous at the first page stays focusable and does nothing", async () => {
    await I.seeTriggerDisabled(I.previousTrigger)
    await I.focusPrev()
    await I.pressKey("Enter")
    await I.seeFocused(I.previousTrigger)
    await I.seeCurrentPage(1)
  })

  test("pressing Previous onto the first page keeps focus on it", async () => {
    await I.clickItem("2")
    await I.focusPrev()
    await I.pressKey("Enter")
    await I.seeCurrentPage(1)
    await I.seeFocused(I.previousTrigger)
    await I.seeTriggerDisabled(I.previousTrigger)
  })

  test("pressing Next onto the last page keeps focus on it", async () => {
    await I.clickItem("100")
    await I.clickPrev()
    await I.focusNext()
    await I.pressKey("Enter")
    await I.seeCurrentPage(100)
    await I.seeFocused(I.nextTrigger)
    await I.seeTriggerDisabled(I.nextTrigger)
  })
})

test.describe("pagination / first and last", () => {
  test.beforeEach(async () => {
    await I.goto("/pagination/first-last")
  })

  test("Last goes to the last page and disables Next and Last", async () => {
    await I.lastTrigger.click()
    await I.seeCurrentPage(50)
    await I.seeTriggerDisabled(I.nextTrigger)
    await I.seeTriggerDisabled(I.lastTrigger)
  })

  test("First goes to the first page and disables Previous and First", async () => {
    await I.firstTrigger.click()
    await I.seeCurrentPage(1)
    await I.seeTriggerDisabled(I.previousTrigger)
    await I.seeTriggerDisabled(I.firstTrigger)
    await I.seeTriggerEnabled(I.nextTrigger)
  })
})

test.describe("pagination / links", () => {
  test.beforeEach(async () => {
    await I.goto("/pagination/links")
  })

  test("pages and steps are links to their pages", async () => {
    await I.seeHref(I.pageItem(2), "?page=2")
    await I.seeHref(I.nextTrigger, "?page=2")
  })

  test("a step at an end has no href and is disabled", async () => {
    await I.dontSeeHref(I.previousTrigger)
    await I.seeTriggerDisabled(I.previousTrigger)
  })

  test("pressing a link follows it", async () => {
    await I.pageItem(3).click()
    await expect(I.page).toHaveURL(/\?page=3/)
    await I.seeCurrentPage(3)
  })

  test("Next onto the last page goes there, not past it", async () => {
    await I.goto("/pagination/links?page=19")
    await I.nextTrigger.click()
    await expect(I.page).toHaveURL(/\?page=20/)
    await I.seeCurrentPage(20)
    await I.dontSeeHref(I.nextTrigger)
  })

  test("a modifier click leaves the current page", async () => {
    const popup = I.page.context().waitForEvent("page")
    await I.pageItem(3).click({ modifiers: ["ControlOrMeta"] })
    await popup
    await I.seeCurrentPage(1)
    await expect(I.page).not.toHaveURL(/\?page=3/)
  })
})
