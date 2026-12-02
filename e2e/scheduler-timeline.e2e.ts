import { expect, test } from "./_test"
import { SchedulerModel } from "./models/scheduler.model"

let I: SchedulerModel

test.describe("scheduler / timeline", () => {
  test.beforeEach(async ({ page }) => {
    I = new SchedulerModel(page)
    await I.goto("/scheduler/timeline")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("renders one lane per resource and one slot per day", async () => {
    await expect(I.timelineRows).toHaveCount(4)
    await expect(I.timelineSlots).toHaveCount(7)
    await expect(I.getTimelineRow("amelia")).toBeVisible()
  })

  test("scopes each event to its resource lane", async () => {
    await expect(I.getTimelineRow("amelia").locator("[data-event-id='r-1']")).toBeVisible()
    await expect(I.getTimelineRow("brooke").locator("[data-event-id='r-2']")).toBeVisible()
    await expect(I.getTimelineRow("amelia").locator("[data-event-id='r-2']")).toHaveCount(0)
  })

  test("a multi-day event spans proportionally to its duration", async () => {
    // "Maintenance" runs Thu 08:00 -> Sat 12:00 across a 7 day range
    const span = await I.getTimelineSpan("r-maintenance")
    expect(span.size).toBeGreaterThan(1 / 7)
    expect(span.size).toBeLessThan(3 / 7)
    // and it starts in the back half of the week
    expect(span.offset).toBeGreaterThan(0.5)
  })

  test("a shorter event spans less than a longer one", async () => {
    const consult = await I.getTimelineSpan("r-2")
    const maintenance = await I.getTimelineSpan("r-maintenance")
    expect(consult.size).toBeLessThan(maintenance.size)
  })

  test("overlapping events in a lane stack instead of covering each other", async () => {
    const consult = await I.getTimelineEvent("r-1").boundingBox()
    const doubleBooked = await I.getTimelineEvent("r-4").boundingBox()
    expect(doubleBooked!.y).toBeGreaterThan(consult!.y + consult!.height - 1)
  })

  test("[pointer] dragging an event along its lane moves it by whole slots", async () => {
    const before = await I.getTimelineSpan("r-maintenance")
    await I.dragTimelineEvent("r-maintenance", -(await I.getTimelineDayWidth()))

    const after = await I.getTimelineSpan("r-maintenance")
    expect(after.offset).toBeCloseTo(before.offset - 1 / 7, 2)
    expect(after.size).toBeCloseTo(before.size, 3)
  })

  test("[pointer] dragging an event to another lane moves it to that resource", async () => {
    await I.dragTimelineEvent("r-maintenance", 0, -(await I.getTimelineRowHeight()))

    await expect(I.getTimelineRow("brooke").locator("[data-event-id='r-maintenance']")).toBeVisible()
    await expect(I.getTimelineRow("chidi").locator("[data-event-id='r-maintenance']")).toHaveCount(0)
  })

  test("[pointer] a disabled resource's lane takes no events", async () => {
    await I.dragTimelineEvent("r-maintenance", 0, await I.getTimelineRowHeight())

    await expect(I.getTimelineRow("chidi").locator("[data-event-id='r-maintenance']")).toBeVisible()
    await expect(I.getTimelineRow("dara").locator("[data-event-id='r-maintenance']")).toHaveCount(0)
  })

  test("[pointer] dragging the end handle shortens the event, keeping its start", async () => {
    const before = await I.getTimelineSpan("r-maintenance")
    await I.dragTimelineResizeHandle("r-maintenance", "end", -(await I.getTimelineDayWidth()))

    const after = await I.getTimelineSpan("r-maintenance")
    expect(after.offset).toBeCloseTo(before.offset, 3)
    expect(after.size).toBeCloseTo(before.size - 1 / 7, 2)
  })

  test("[pointer] dragging the start handle lengthens the event, keeping its end", async () => {
    const before = await I.getTimelineSpan("r-maintenance")
    await I.dragTimelineResizeHandle("r-maintenance", "start", -(await I.getTimelineDayWidth()))

    const after = await I.getTimelineSpan("r-maintenance")
    expect(after.offset + after.size).toBeCloseTo(before.offset + before.size, 3)
    expect(after.size).toBeCloseTo(before.size + 1 / 7, 2)
  })

  test("[pointer] dragging an event doesn't select text", async () => {
    await I.dragTimelineEvent("r-maintenance", -400, 120)
    expect(await I.page.evaluate(() => window.getSelection()?.toString())).toBe("")
  })

  test("[keyboard] arrows along the lane move the event a slot", async () => {
    const before = await I.getTimelineSpan("r-maintenance")
    await I.getTimelineEvent("r-maintenance").focus()
    await I.pressKey("ArrowRight", 2)

    const after = await I.getTimelineSpan("r-maintenance")
    // two 30-minute slots of a seven-day range
    expect(after.offset - before.offset).toBeCloseTo(1 / (7 * 24), 3)
    await expect(I.getTimelineEvent("r-maintenance")).toBeFocused()
  })

  test("[keyboard] Shift with an arrow resizes the event", async () => {
    const before = await I.getTimelineSpan("r-maintenance")
    await I.getTimelineEvent("r-maintenance").focus()
    await I.pressKey("Shift+ArrowLeft", 2)

    const after = await I.getTimelineSpan("r-maintenance")
    expect(after.offset).toBeCloseTo(before.offset, 3)
    expect(before.size - after.size).toBeCloseTo(1 / (7 * 24), 3)
  })

  test("[keyboard] arrows across lanes move the event to another resource", async () => {
    await I.getTimelineEvent("r-maintenance").focus()
    await I.pressKey("ArrowUp")
    await expect(I.getTimelineRow("brooke").locator("[data-event-id='r-maintenance']")).toBeFocused()

    // Dara is disabled, so Down from Chidi stays put
    await I.pressKey("ArrowDown", 2)
    await expect(I.getTimelineRow("chidi").locator("[data-event-id='r-maintenance']")).toBeFocused()
  })

  test("[keyboard] a move and a resize are announced", async () => {
    await I.getTimelineEvent("r-maintenance").focus()
    await I.pressKey("ArrowRight")
    await expect(I.liveRegion()).toContainText("Maintenance moved to Thursday, May 16, 8:30")

    await I.pressKey("Shift+ArrowLeft")
    await expect(I.liveRegion()).toContainText("Maintenance now Thursday, May 16, 8:30")

    await I.pressKey("ArrowUp")
    await expect(I.liveRegion()).toContainText("Brooke Chen")
  })

  test("[keyboard] arrows with Ctrl, Meta or Alt are left alone", async () => {
    const before = await I.getTimelineSpan("r-maintenance")
    await I.getTimelineEvent("r-maintenance").focus()
    await I.pressKey("Control+ArrowRight")
    await I.pressKey("Alt+ArrowRight")
    await I.pressKey("Shift+ArrowUp")

    expect(await I.getTimelineSpan("r-maintenance")).toEqual(before)
    await expect(I.getTimelineRow("chidi").locator("[data-event-id='r-maintenance']")).toBeVisible()
  })

  test("[pointer] Escape puts a dragged event back, and says so", async () => {
    const before = await I.getTimelineSpan("r-maintenance")
    const box = await I.getTimelineEvent("r-maintenance").boundingBox()
    await I.page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2)
    await I.page.mouse.down()
    await I.page.mouse.move(box!.x + box!.width / 2 - 120, box!.y + box!.height / 2, { steps: 6 })
    await I.pressKey("Escape")
    await I.page.mouse.up()

    expect(await I.getTimelineSpan("r-maintenance")).toEqual(before)
    await expect(I.liveRegion()).toContainText("Maintenance put back")
  })

  test("[pointer] pressing an event doesn't mark it dragged until it moves", async () => {
    const box = await I.getTimelineEvent("r-maintenance").boundingBox()
    await I.page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2)
    await I.page.mouse.down()
    await expect(I.getTimelineEvent("r-maintenance")).not.toHaveAttribute("data-dragging")

    await I.page.mouse.move(box!.x + box!.width / 2 + 60, box!.y + box!.height / 2, { steps: 4 })
    await expect(I.getTimelineEvent("r-maintenance")).toHaveAttribute("data-dragging")
    await I.page.mouse.up()
  })

  test("[pointer] next and prev move the range by a week", async () => {
    const before = await I.headerTitle.textContent()
    await I.clickNext()
    expect(await I.headerTitle.textContent()).not.toEqual(before)
    await I.clickPrev()
    expect(await I.headerTitle.textContent()).toEqual(before)
  })
})
