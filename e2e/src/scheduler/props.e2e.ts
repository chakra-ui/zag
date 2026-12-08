import { SchedulerModel } from "@zag-js/testing/playwright"
import { schedulerAnchor } from "@zag-js/shared"
import { expect, test, type Page } from "../../_test"
import { holdEvent, holdEventOver } from "./_pointer"

/** The anchor is a Wednesday, so its week runs Sun -2 … Sat +3. */
const anchorDay = (offset: number) => schedulerAnchor.add({ days: offset }).toString()
/** Column index of an anchor-relative day within the anchor week. */
const anchorColumn = (offset: number) => offset + 3

let I: SchedulerModel

const event = (page: Page, id: string) => page.locator(`[data-scheduler-event][data-event-id='${id}']`)
const dropLog = (page: Page) => page.getByTestId("drop-log")
const allDayRow = (page: Page) => page.locator("[data-scheduler-all-day-row]")
const allDayCell = (page: Page, date: string) =>
  page.locator(`[data-scheduler-day-cell][data-all-day][data-date='${date}']`)

test.describe("scheduler / timeZone", () => {
  test.beforeEach(async ({ page }) => {
    I = new SchedulerModel({ page })
    await page.goto("/scheduler/timezone")
  })

  // today resolved against the selected zone, and an event's formatted time
  const todayText = (page: Page) => page.getByTestId("today")
  const eventTime = (page: Page, id: string) => page.getByTestId(`time-${id}`)
  const selectTimeZone = (page: Page, zone: string) => page.selectOption("[data-testid=zone]", zone)

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("renders an event time for the selected zone", async ({ page }) => {
    await expect(eventTime(page, "1")).not.toBeEmpty()
  })

  test("resolves today against the selected zone", async ({ page }) => {
    await expect(todayText(page)).toHaveText(/^\d{4}-\d{2}-\d{2}$/)
    await selectTimeZone(page, "Asia/Tokyo")
    await expect(todayText(page)).toHaveText(/^\d{4}-\d{2}-\d{2}$/)
  })

  test("event times are zoneless, so they read the same in every zone", async ({ page }) => {
    const utc = await eventTime(page, "1").textContent()
    await selectTimeZone(page, "Asia/Tokyo")
    await expect(eventTime(page, "1")).toHaveText(utc!)
  })
})

test.describe("scheduler / editable events", () => {
  test.beforeEach(async ({ page }) => {
    I = new SchedulerModel({ page })
    await page.goto("/scheduler/editable-events")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("marks a disabled event", async () => {
    await I.seeEventIsDisabled("locked")
  })

  test("reports a conflict on both overlapping events", async () => {
    await I.seeEventHasConflict("conflict-a")
    await I.seeEventHasConflict("conflict-b")
    // a non-overlapping event stays clean
    await I.dontSeeEventHasConflict("movable")
  })

  test("[pointer] canDragEvent blocks dragging a disabled event", async () => {
    const before = await I.grabEventBox("locked")
    await I.dragEvent("locked", { x: 0, y: 80 })
    const after = await I.grabEventBox("locked")
    expect(after?.y).toBeCloseTo(before!.y, 0)
  })

  test("[pointer] canResizeEvent blocks resizing a fixed-length event", async () => {
    const before = await I.grabEventBox("fixed-length")
    await I.dragEventResizeHandle("fixed-length", { x: 0, y: 60 })
    const after = await I.grabEventBox("fixed-length")
    expect(after?.height).toBeCloseTo(before!.height, 0)
  })

  test("[pointer] an editable event still moves", async () => {
    const before = await I.grabEventBox("movable")
    await I.dragEvent("movable", { x: 0, y: 80 })
    const after = await I.grabEventBox("movable")
    expect(after!.y).toBeGreaterThan(before!.y)
  })
})

test.describe("scheduler / i18n", () => {
  test.beforeEach(async ({ page }) => {
    I = new SchedulerModel({ page })
    await page.goto("/scheduler/i18n")
  })

  const selectLocale = (page: Page, locale: string) => page.selectOption("[data-testid=locale]", locale)

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("translations reach the trigger labels", async ({ page }) => {
    const previousTrigger = page.locator("[data-scheduler-previous-trigger]")
    await expect(previousTrigger).toHaveAttribute("aria-label", "Previous")
    await selectLocale(page, "de-DE")
    await expect(previousTrigger).toHaveAttribute("aria-label", "Zurück")
  })

  test("viewText drives the view item labels", async ({ page }) => {
    const weekItem = page.locator("[data-scheduler-view-item][data-view='week']")
    await expect(weekItem).toHaveText("Week")
    await selectLocale(page, "de-DE")
    await expect(weekItem).toHaveText("Woche")
  })

  test("viewSelectLabel is translated", async ({ page }) => {
    const viewSelect = page.locator("[data-scheduler-view-select]")
    await expect(viewSelect).toHaveAttribute("aria-label", "Calendar view")
    await selectLocale(page, "de-DE")
    await expect(viewSelect).toHaveAttribute("aria-label", "Kalenderansicht")
  })

  test("an rtl locale flips the root direction", async ({ page }) => {
    const root = page.locator("[data-scheduler-root]")
    await expect(root).toHaveAttribute("dir", "ltr")
    await selectLocale(page, "ar-EG")
    await expect(root).toHaveAttribute("dir", "rtl")
  })

  test("the locale drives the weekday labels", async ({ page }) => {
    const firstHeader = page.locator("[data-scheduler-column-header]").first()
    const en = await firstHeader.textContent()
    await selectLocale(page, "de-DE")
    await expect(firstHeader).not.toHaveText(en!)
  })
})

/** Placement of an all-day bar: the cell it starts in, and how many cells wide it renders */
function barPlacement(page: Page, id: string) {
  return event(page, id)
    .first()
    .evaluate((el) => {
      const cell = el.closest("[data-scheduler-day-cell]")!
      const cells = [...cell.parentElement!.querySelectorAll("[data-scheduler-day-cell]")]
      return {
        column: cells.indexOf(cell),
        span: Math.round(el.getBoundingClientRect().width / cell.getBoundingClientRect().width),
      }
    })
}

/** Drags an all-day event's edge onto the cell for `date`, resizing it by whole days */
async function resizeAllDayTo(page: Page, id: string, edge: "start" | "end", date: string) {
  const handle = await event(page, id)
    .first()
    .locator(`[data-scheduler-event-resize-handle][data-edge='${edge}']`)
    .boundingBox()
  const cell = await allDayCell(page, date).boundingBox()
  await page.mouse.move(handle!.x + handle!.width / 2, handle!.y + handle!.height / 2)
  await page.mouse.down()
  await page.mouse.move(cell!.x + cell!.width / 2, cell!.y + cell!.height / 2, { steps: 10 })
  await page.mouse.up()
}

/** The levels the all-day row reports, which is what sizes it */
function allDayRowLevels(page: Page) {
  return allDayRow(page).evaluate((el) =>
    Number(getComputedStyle(el).getPropertyValue("--scheduler-all-day-rows").trim()),
  )
}

/** Whether any all-day bar reaches below the row, into the time grid */
async function barEscapesRow(page: Page) {
  const row = await allDayRow(page).boundingBox()
  const lowest = await page
    .locator("[data-scheduler-event][data-all-day]")
    .evaluateAll((els) => Math.max(...els.map((e) => e.getBoundingClientRect().bottom)))
  return lowest > row!.y + row!.height
}

test.describe("scheduler / all-day", () => {
  test.beforeEach(async ({ page }) => {
    I = new SchedulerModel({ page })
    await page.goto("/scheduler/all-day")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("a multi-day event renders as one bar, not one chip per day", async ({ page }) => {
    // `offsite` runs anchor+1 -> anchor+3, wholly inside the anchor week
    await expect(event(page, "offsite")).toHaveCount(1)
    expect(await barPlacement(page, "offsite")).toEqual({ column: anchorColumn(1), span: 3 })
    await expect(event(page, "offsite")).not.toHaveAttribute("data-clip-end", "")
  })

  test("a bar clipped by the range carries no handle on that end", async ({ page }) => {
    // `conference` runs anchor+4 -> anchor+8, so the week cuts it short
    await I.clickNextTrigger()
    const handle = (edge: string) =>
      event(page, "conference").locator(`[data-scheduler-event-resize-handle][data-edge='${edge}']`)
    await expect(event(page, "conference")).toHaveAttribute("data-clip-start", "")
    await expect(handle("start")).toHaveCount(0)
    await expect(handle("end")).toHaveCount(1)
  })

  test("[pointer] dragging moves the bar by whole days", async ({ page }) => {
    expect(await barPlacement(page, "holiday")).toEqual({ column: anchorColumn(0), span: 1 })
    await holdEventOver(page, I, "holiday", allDayCell(page, anchorDay(2)))
    await page.mouse.up()
    await expect(dropLog(page)).toHaveText(`holiday allDay:true ${anchorDay(2)} → ${anchorDay(2)} Δ2d0m`)
    expect(await barPlacement(page, "holiday")).toEqual({ column: anchorColumn(2), span: 1 })
  })

  test("[pointer] the bar itself tracks the pointer, with no overlay in the time grid", async ({ page }) => {
    await holdEventOver(page, I, "holiday", allDayCell(page, anchorDay(1)))
    expect(await barPlacement(page, "holiday")).toEqual({ column: anchorColumn(1), span: 1 })
    await expect(page.locator("[data-scheduler-day-column] [data-scheduler-drag-ghost]:not([hidden])")).toHaveCount(0)
    await expect(page.locator("[data-scheduler-day-column] [data-scheduler-drag-origin]:not([hidden])")).toHaveCount(0)
    await page.mouse.up()
  })

  test("[pointer] the dragged bar stays visible — it is its own preview", async ({ page }) => {
    await holdEventOver(page, I, "holiday", allDayCell(page, anchorDay(2)))
    const bar = event(page, "holiday").first()
    await expect(bar).toBeVisible()
    await expect(bar).toHaveText("Company holiday")
    expect(await bar.evaluate((el) => getComputedStyle(el).opacity)).toBe("1")
    await page.mouse.up()
  })

  test("[pointer] no bar escapes the row, at rest or mid-drag", async ({ page }) => {
    // the row is free to deepen when a drag stacks another bar; what it must never do is let one
    // spill into the time grid below
    expect(await barEscapesRow(page)).toBe(false)
    await holdEventOver(page, I, "holiday", allDayCell(page, anchorDay(3)))
    expect(await barEscapesRow(page)).toBe(false)
    await page.mouse.up()
  })

  test("[pointer] resizing the end extends the bar by whole days", async ({ page }) => {
    await resizeAllDayTo(page, "holiday", "end", anchorDay(3))
    expect(await barPlacement(page, "holiday")).toEqual({ column: anchorColumn(0), span: 4 })
  })

  test("[pointer] resizing the start pulls the bar forward", async ({ page }) => {
    await resizeAllDayTo(page, "holiday", "end", anchorDay(3))
    await resizeAllDayTo(page, "holiday", "start", anchorDay(2))
    expect(await barPlacement(page, "holiday")).toEqual({ column: anchorColumn(2), span: 2 })
  })

  test("[pointer] an edge dragged past the other clamps to a single day", async ({ page }) => {
    await resizeAllDayTo(page, "holiday", "end", anchorDay(3))
    // `end` is inclusive, so one day is the floor rather than an inverted range
    await resizeAllDayTo(page, "holiday", "end", anchorDay(-2))
    expect(await barPlacement(page, "holiday")).toEqual({ column: anchorColumn(0), span: 1 })
  })

  test("[pointer] dropping an all-day event in the grid reports a timed drop", async ({ page }) => {
    // straight down into the middle of the time grid, staying in the event's own column
    const point = await I.grabPoint("holiday")
    const bar = await I.grabEventBox("holiday")
    const grid = await page.locator("[data-scheduler-grid]").boundingBox()
    await holdEvent(page, I, "holiday", { x: 0, y: grid!.y + grid!.height / 2 - (bar!.y + point.y) })
    await page.mouse.up()

    await expect(dropLog(page)).toContainText("allDay:false")
    const [, from, to] = (await dropLog(page).textContent())!.match(/T(\d{2}:\d{2}):00 → \S*T(\d{2}:\d{2}):00/)!
    const mins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3))
    expect(mins(to) - mins(from)).toBe(60)
  })

  test("[pointer] dropping a timed event in the all-day row reports an all-day drop", async ({ page }) => {
    await holdEventOver(page, I, "standup-wed", allDayCell(page, anchorDay(0)))
    await page.mouse.up()
    await expect(dropLog(page)).toHaveText(`standup-wed allDay:true ${anchorDay(0)} → ${anchorDay(0)} Δ0d-540m`)
  })

  test("the all-day row grows to fit the stacked bars", async ({ page }) => {
    // `offsite` and `conference` overlap in the anchor week, so the row needs two levels
    expect(await allDayRowLevels(page)).toBe(2)
    // a bar escaping the row would spill into the time grid below
    expect(await barEscapesRow(page)).toBe(false)
  })

  test("[pointer] capping the rows collapses the rest into per-day counts", async ({ page }) => {
    await page.getByTestId("cap-rows").check()

    const moreButtons = page.locator("[data-scheduler-day-cell][data-all-day] [data-scheduler-more-events]")
    expect(await allDayRowLevels(page)).toBe(1)
    await expect(moreButtons).toHaveCount(2)
    await expect(moreButtons.first()).toHaveText("+1 more")
  })
})
