import { SchedulerModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: SchedulerModel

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
    await I.seeEventInResource({ id: "r-1", resource: "amelia" })
    await I.seeEventInResource({ id: "r-2", resource: "brooke" })
    await I.dontSeeEventInResource({ id: "r-2", resource: "amelia" })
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

  test("[pointer] dragging an event along its lane moves it by whole slots", async () => {
    const before = await I.grabTimelineSpan("r-maintenance")
    await I.dragEvent("r-maintenance", { x: -(await I.grabTimelineSlotWidth()), y: 0 })

    const after = await I.grabTimelineSpan("r-maintenance")
    expect(after.offset).toBeCloseTo(before.offset - 1 / 7, 2)
    expect(after.size).toBeCloseTo(before.size, 3)
  })

  test("[pointer] dragging an event to another lane moves it to that resource", async () => {
    await I.dragEventOnto("r-maintenance", { resource: "brooke" })

    await I.seeEventInResource({ id: "r-maintenance", resource: "brooke" })
    await I.dontSeeEventInResource({ id: "r-maintenance", resource: "chidi" })
  })

  test("[pointer] a disabled resource's lane takes no events", async () => {
    await I.dragEventOnto("r-maintenance", { resource: "dara" })

    await I.seeEventInResource({ id: "r-maintenance", resource: "chidi" })
    await I.dontSeeEventInResource({ id: "r-maintenance", resource: "dara" })
  })

  test("[pointer] dragging the end handle shortens the event, keeping its start", async () => {
    const before = await I.grabTimelineSpan("r-maintenance")
    await I.dragEventResizeHandle("r-maintenance", { x: -(await I.grabTimelineSlotWidth()), y: 0 }, { edge: "end" })

    const after = await I.grabTimelineSpan("r-maintenance")
    expect(after.offset).toBeCloseTo(before.offset, 3)
    expect(after.size).toBeCloseTo(before.size - 1 / 7, 2)
  })

  test("[pointer] dragging the start handle lengthens the event, keeping its end", async () => {
    const before = await I.grabTimelineSpan("r-maintenance")
    await I.dragEventResizeHandle("r-maintenance", { x: -(await I.grabTimelineSlotWidth()), y: 0 }, { edge: "start" })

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
    await I.seeEventInResource({ id: "r-maintenance", resource: "brooke" })
    await I.seeEventIsFocused("r-maintenance")

    // Dara is disabled, so Down from Chidi stays put
    await I.pressKey("ArrowDown", 2)
    await I.seeEventInResource({ id: "r-maintenance", resource: "chidi" })
    await I.seeEventIsFocused("r-maintenance")
  })

  test("[keyboard] a move and a resize are announced", async () => {
    await I.focusEvent("r-maintenance")
    await I.pressKey("ArrowRight")
    await I.seeAnnouncement("Maintenance moved to Thursday, May 16, 8:30")

    await I.pressKey("Shift+ArrowLeft")
    await I.seeAnnouncement("Maintenance now Thursday, May 16, 8:30")

    await I.pressKey("ArrowUp")
    await I.seeAnnouncement("Brooke Chen")
  })

  test("[keyboard] arrows with Ctrl, Meta or Alt are left alone", async () => {
    const before = await I.grabTimelineSpan("r-maintenance")
    await I.focusEvent("r-maintenance")
    await I.pressKey("Control+ArrowRight")
    await I.pressKey("Alt+ArrowRight")
    await I.pressKey("Shift+ArrowUp")

    expect(await I.grabTimelineSpan("r-maintenance")).toEqual(before)
    await I.seeEventInResource({ id: "r-maintenance", resource: "chidi" })
  })

  test("[pointer] Escape puts a dragged event back, and says so", async () => {
    const before = await I.grabTimelineSpan("r-maintenance")
    await I.dragEvent("r-maintenance", { x: -120, y: 0 }, { release: false })
    await I.pressKey("Escape")
    await I.releasePointer()

    expect(await I.grabTimelineSpan("r-maintenance")).toEqual(before)
    await I.seeAnnouncement("Maintenance put back")
  })

  test("[pointer] pressing an event doesn't mark it dragged until it moves", async () => {
    await I.dragEvent("r-maintenance", { x: 0, y: 0 }, { release: false })
    await I.dontSeeEventIsDragging("r-maintenance")
    await I.releasePointer()

    await I.dragEvent("r-maintenance", { x: 60, y: 0 }, { release: false })
    await I.seeEventIsDragging("r-maintenance")
    await I.releasePointer()
  })

  test("[pointer] next and prev move the range by a week", async () => {
    const before = await I.grabHeaderTitle()
    await I.clickNextTrigger()
    expect(await I.grabHeaderTitle()).not.toEqual(before)
    await I.clickPreviousTrigger()
    expect(await I.grabHeaderTitle()).toEqual(before)
  })
})
