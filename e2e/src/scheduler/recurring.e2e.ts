import { SchedulerModel } from "@zag-js/testing/playwright"
import { schedulerAnchor } from "@zag-js/shared"
import { expect, test, type Page } from "../../_test"

let I: SchedulerModel

const anchorDay = (offset: number) => schedulerAnchor.add({ days: offset }).toString().slice(0, 10)

const instances = (page: Page, baseId: string) => page.locator(`[data-scheduler-event][data-event-id^='${baseId}:']`)

/** Expanded instances of a recurring series, as `<id>:<n>` */
function instanceIdsOf(page: Page, baseId: string) {
  return instances(page, baseId).evaluateAll((els) => els.map((e) => e.getAttribute("data-event-id")!))
}

/** The days a recurring series lands on, in column order */
function instanceDaysOf(page: Page, baseId: string) {
  return instances(page, baseId).evaluateAll((els) =>
    els.map((e) => e.closest("[data-scheduler-day-column]")!.getAttribute("data-date")!.slice(0, 10)).sort(),
  )
}

test.describe("scheduler / recurring", () => {
  test.beforeEach(async ({ page }) => {
    I = new SchedulerModel({ page })
    await page.goto("/scheduler/recurring")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("FREQ=DAILY expands to one instance per day through the range", async ({ page }) => {
    // the series starts on the anchor, so it covers the anchor through the last visible day
    expect(await instanceDaysOf(page, "daily")).toEqual([anchorDay(0), anchorDay(1), anchorDay(2), anchorDay(3)])
  })

  test("BYDAY expands only on the listed weekdays", async ({ page }) => {
    // MWF from a Wednesday anchor: Wed and Fri fall inside the week, Mon is before the series
    expect(await instanceDaysOf(page, "mwf")).toEqual([anchorDay(0), anchorDay(2)])
  })

  test("INTERVAL=2 skips the off weeks", async ({ page }) => {
    expect(await instanceDaysOf(page, "biweekly-tue")).toEqual([anchorDay(-1)])
  })

  test("every instance of a series carries a distinct id", async ({ page }) => {
    const ids = await instanceIdsOf(page, "daily")
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(id).toMatch(/^daily:\d+$/)
  })

  test("[pointer] navigating forward re-expands the series", async ({ page }) => {
    const before = await instanceDaysOf(page, "daily")
    await I.clickNextTrigger()
    const after = await instanceDaysOf(page, "daily")
    expect(after).not.toEqual(before)
    // COUNT=10 from the anchor, so the tail lands in the following week
    expect(after.length).toBeGreaterThan(0)
  })
})
