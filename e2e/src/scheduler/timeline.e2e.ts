import { SchedulerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: SchedulerModel

const liveRegion = (page: Page) => page.locator("[data-scheduler-root] [data-live-announcer]")

/** A day's width along the timeline: a seventh of the track */
async function dayWidth(page: Page) {
  const track = await page.locator("[data-scheduler-timeline-track]").first().boundingBox()
  if (!track) throw new Error("Timeline track not found")
  return track.width / 7
}

async function rowHeight(page: Page) {
  const row = await page.locator("[data-scheduler-timeline-row]").first().boundingBox()
  if (!row) throw new Error("Timeline row not found")
  return row.height
}

test.describe("scheduler / timeline", () => {
  test.beforeEach(async ({ page }) => {
    I = new SchedulerModel({ page })
    await page.goto("/scheduler/timeline")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("renders one lane per resource and one slot per day", async ({ page }) => {
    await expect(page.locator("[data-scheduler-timeline-row]")).toHaveCount(4)
    await expect(page.locator("[data-scheduler-timeline-slot]")).toHaveCount(7)
    await expect(page.locator("[data-scheduler-timeline-row][data-resource='amelia']")).toBeVisible()
  })

  test("scopes each event to its resource lane", async () => {
    await I.seeEventInResource("r-1", "amelia")
    await I.seeEventInResource("r-2", "brooke")
    await I.dontSeeEventInResource("r-2", "amelia")
  })

  test("a multi-day event spans proportionally to its duration", async () => {
    // "Maintenance" runs Thu 08:00 -> Sat 12:00 across a 7 day range
    const span = await I.grabTimelineSpan("r-maintenance")
    expect(span.size).toBeGreaterThan(1 / 7)
    expect(span.size).toBeLessThan(3 / 7)
    // and it starts in the back half of the week
    expect(span.offset).toBeGreaterThan(0.5)
  })

  test("a shorter event spans less than a longer one", async () => {
    const consult = await I.grabTimelineSpan("r-2")
    const maintenance = await I.grabTimelineSpan("r-maintenance")
    expect(consult.size).toBeLessThan(maintenance.size)
  })

  test("overlapping events in a lane stack instead of covering each other", async () => {
    const consult = await I.grabEventBox("r-1")
    const doubleBooked = await I.grabEventBox("r-4")
    expect(doubleBooked!.y).toBeGreaterThan(consult!.y + consult!.height - 1)
  })

  test("[pointer] dragging an event along its lane moves it by whole slots", async ({ page }) => {
    const before = await I.grabTimelineSpan("r-maintenance")
    await I.dragEvent("r-maintenance", { x: -(await dayWidth(page)), y: 0 })

    const after = await I.grabTimelineSpan("r-maintenance")
    expect(after.offset).toBeCloseTo(before.offset - 1 / 7, 2)
    expect(after.size).toBeCloseTo(before.size, 3)
  })

  test("[pointer] dragging an event to another lane moves it to that resource", async ({ page }) => {
    await I.dragEvent("r-maintenance", { x: 0, y: -(await rowHeight(page)) })

    await I.seeEventInResource("r-maintenance", "brooke")
    await I.dontSeeEventInResource("r-maintenance", "chidi")
  })

  test("[pointer] a disabled resource's lane takes no events", async ({ page }) => {
    await I.dragEvent("r-maintenance", { x: 0, y: await rowHeight(page) })

    await I.seeEventInResource("r-maintenance", "chidi")
    await I.dontSeeEventInResource("r-maintenance", "dara")
  })

  test("[pointer] dragging the end handle shortens the event, keeping its start", async ({ page }) => {
    const before = await I.grabTimelineSpan("r-maintenance")
    await I.dragEventResizeHandle("r-maintenance", { x: -(await dayWidth(page)), y: 0 }, { edge: "end" })

    const after = await I.grabTimelineSpan("r-maintenance")
    expect(after.offset).toBeCloseTo(before.offset, 3)
    expect(after.size).toBeCloseTo(before.size - 1 / 7, 2)
  })

  test("[pointer] dragging the start handle lengthens the event, keeping its end", async ({ page }) => {
    const before = await I.grabTimelineSpan("r-maintenance")
    await I.dragEventResizeHandle("r-maintenance", { x: -(await dayWidth(page)), y: 0 }, { edge: "start" })

    const after = await I.grabTimelineSpan("r-maintenance")
    expect(after.offset + after.size).toBeCloseTo(before.offset + before.size, 3)
    expect(after.size).toBeCloseTo(before.size + 1 / 7, 2)
  })

  test("[pointer] dragging an event doesn't select text", async ({ page }) => {
    await I.dragEvent("r-maintenance", { x: -400, y: 120 })
    expect(await page.evaluate(() => window.getSelection()?.toString())).toBe("")
  })

  test("[keyboard] arrows along the lane move the event a slot", async () => {
    const before = await I.grabTimelineSpan("r-maintenance")
    await I.focusEvent("r-maintenance")
    await I.pressKey("ArrowRight", 2)

    const after = await I.grabTimelineSpan("r-maintenance")
    // two 30-minute slots of a seven-day range
    expect(after.offset - before.offset).toBeCloseTo(1 / (7 * 24), 3)
    await I.seeEventIsFocused("r-maintenance")
  })

  test("[keyboard] Shift with an arrow resizes the event", async () => {
    const before = await I.grabTimelineSpan("r-maintenance")
    await I.focusEvent("r-maintenance")
    await I.pressKey("Shift+ArrowLeft", 2)

    const after = await I.grabTimelineSpan("r-maintenance")
    expect(after.offset).toBeCloseTo(before.offset, 3)
    expect(before.size - after.size).toBeCloseTo(1 / (7 * 24), 3)
  })

  test("[keyboard] arrows across lanes move the event to another resource", async () => {
    await I.focusEvent("r-maintenance")
    await I.pressKey("ArrowUp")
    await I.seeEventInResource("r-maintenance", "brooke")
    await I.seeEventIsFocused("r-maintenance")

    // Dara is disabled, so Down from Chidi stays put
    await I.pressKey("ArrowDown", 2)
    await I.seeEventInResource("r-maintenance", "chidi")
    await I.seeEventIsFocused("r-maintenance")
  })

  test("[keyboard] a move and a resize are announced", async ({ page }) => {
    await I.focusEvent("r-maintenance")
    await I.pressKey("ArrowRight")
    await expect(liveRegion(page)).toContainText("Maintenance moved to Thursday, May 16, 8:30")

    await I.pressKey("Shift+ArrowLeft")
    await expect(liveRegion(page)).toContainText("Maintenance now Thursday, May 16, 8:30")

    await I.pressKey("ArrowUp")
    await expect(liveRegion(page)).toContainText("Brooke Chen")
  })

  test("[keyboard] arrows with Ctrl, Meta or Alt are left alone", async () => {
    const before = await I.grabTimelineSpan("r-maintenance")
    await I.focusEvent("r-maintenance")
    await I.pressKey("Control+ArrowRight")
    await I.pressKey("Alt+ArrowRight")
    await I.pressKey("Shift+ArrowUp")

    expect(await I.grabTimelineSpan("r-maintenance")).toEqual(before)
    await I.seeEventInResource("r-maintenance", "chidi")
  })

  test("[pointer] Escape puts a dragged event back, and says so", async ({ page }) => {
    const before = await I.grabTimelineSpan("r-maintenance")
    const box = await I.grabEventBox("r-maintenance")
    await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2)
    await page.mouse.down()
    await page.mouse.move(box!.x + box!.width / 2 - 120, box!.y + box!.height / 2, { steps: 6 })
    await I.pressKey("Escape")
    await page.mouse.up()

    expect(await I.grabTimelineSpan("r-maintenance")).toEqual(before)
    await expect(liveRegion(page)).toContainText("Maintenance put back")
  })

  test("[pointer] pressing an event doesn't mark it dragged until it moves", async ({ page }) => {
    const box = await I.grabEventBox("r-maintenance")
    await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2)
    await page.mouse.down()
    await I.dontSeeEventIsDragging("r-maintenance")

    await page.mouse.move(box!.x + box!.width / 2 + 60, box!.y + box!.height / 2, { steps: 4 })
    await I.seeEventIsDragging("r-maintenance")
    await page.mouse.up()
  })

  test("[pointer] next and prev move the range by a week", async () => {
    const before = await I.grabHeaderTitle()
    await I.clickNextTrigger()
    expect(await I.grabHeaderTitle()).not.toEqual(before)
    await I.clickPreviousTrigger()
    expect(await I.grabHeaderTitle()).toEqual(before)
  })
})
