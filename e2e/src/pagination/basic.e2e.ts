import { PaginationModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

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
