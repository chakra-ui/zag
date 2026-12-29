import { SchedulerModel } from "@zag-js/testing/playwright"
import { schedulerAnchor } from "@zag-js/shared"
import { expect, test } from "../../_test"

let I: SchedulerModel

const anchorDay = (offset: number) => schedulerAnchor.add({ days: offset }).toString().slice(0, 10)

test.describe("scheduler / recurring", () => {
  test.beforeEach(async ({ page }) => {
    I = new SchedulerModel({ page })
    await page.goto("/scheduler/recurring")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("FREQ=DAILY expands to one instance per day through the range", async () => {
    // the series starts on the anchor, so it covers the anchor through the last visible day
    await I.seeSeriesDates({ seriesId: "daily", dates: [anchorDay(0), anchorDay(1), anchorDay(2), anchorDay(3)] })
  })

  test("BYDAY expands only on the listed weekdays", async () => {
    // MWF from a Wednesday anchor: Wed and Fri fall inside the week, Mon is before the series
    await I.seeSeriesDates({ seriesId: "mwf", dates: [anchorDay(0), anchorDay(2)] })
  })

  test("INTERVAL=2 skips the off weeks", async () => {
    await I.seeSeriesDates({ seriesId: "biweekly-tue", dates: [anchorDay(-1)] })
  })

  test("every instance of a series carries a distinct id", async () => {
    await I.seeNumberOfSeriesEvents({ seriesId: "daily", count: 4 })
    const ids = await I.grabSeriesIds("daily")
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids.every((id) => /^daily:\d+$/.test(id))).toBe(true)
  })

  test("[pointer] navigating forward re-expands the series", async () => {
    await I.seeNumberOfSeriesEvents({ seriesId: "daily", count: 4 })
    const before = await I.grabSeriesDates("daily")
    await I.clickNextTrigger()
    await expect.poll(() => I.grabSeriesDates("daily")).not.toEqual(before)
    const after = await I.grabSeriesDates("daily")
    // COUNT=10 from the anchor, so the tail lands in the following week
    expect(after.length).toBeGreaterThan(0)
  })
})
