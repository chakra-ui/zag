import { SchedulerModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"
import { holdEvent } from "./_pointer"

let I: SchedulerModel

test.describe("scheduler", () => {
  test.beforeEach(async ({ page }) => {
    I = new SchedulerModel({ page })
    await page.goto("/scheduler/basic")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("[pointer] clicking next advances the date", async () => {
    const titleBefore = await I.grabHeaderTitle()
    await I.clickNextTrigger()
    expect(await I.grabHeaderTitle()).not.toEqual(titleBefore)
  })

  test("[pointer] clicking prev goes back", async () => {
    const titleBefore = await I.grabHeaderTitle()
    await I.clickNextTrigger()
    await I.clickPreviousTrigger()
    expect(await I.grabHeaderTitle()).toEqual(titleBefore)
  })

  test("[pointer] clicking today resets date", async () => {
    await I.clickNextTrigger()
    await I.clickNextTrigger()
    await I.clickTodayTrigger()
    await I.seeHeaderTitle("2026")
  })

  test("events are visible in the grid", async () => {
    await I.seeEvent("standup-wed")
    await I.seeEvent("lunch")
  })

  test("a three-deep overlap splits the column into thirds", async ({ page }) => {
    const first = await I.grabEventBox("overlap-a")
    const last = await I.grabEventBox("overlap-c")
    const columnBox = await page
      .locator("[data-scheduler-day-column]:has([data-scheduler-event][data-event-id='overlap-a'])")
      .boundingBox()
    if (!first || !last || !columnBox) throw new Error("Could not get bounding boxes")
    expect(first.width).toBeCloseTo(columnBox.width / 3, -1)
    expect(last.width).toBeCloseTo(columnBox.width / 3, -1)
  })

  test("an event crossing midnight appears on both days", async ({ page }) => {
    await expect(page.locator("[data-scheduler-event][data-event-id='night-shift']")).toHaveCount(2)
  })

  test("[pointer] dragging an event fires onEventDrop", async ({ page }) => {
    const dropPromise = page.waitForEvent("console", (msg) => msg.text().startsWith("event dropped"))
    await I.dragEvent("lunch", { x: 0, y: 60 })
    await dropPromise
  })

  test("[pointer] resizing an event fires onEventResize", async ({ page }) => {
    const resizePromise = page.waitForEvent("console", (msg) => msg.text().startsWith("event resized"))
    await I.dragEventResizeHandle("lunch", { x: 0, y: 30 })
    await resizePromise
  })

  test("[keyboard] pressing Enter on an event fires onEventClick", async ({ page }) => {
    const clickPromise = page.waitForEvent("console", (msg) => msg.text().startsWith("event clicked"))
    await I.focusEvent("lunch")
    await I.pressKey("Enter")
    await clickPromise
  })

  test("[keyboard] pressing Escape during drag cancels the drag", async ({ page }) => {
    await holdEvent(page, I, "lunch", { x: 0, y: 120 })
    await I.seeEventIsDragging("lunch")
    await I.pressKey("Escape")
    await page.mouse.up()
    await I.dontSeeEventIsDragging("lunch")
  })
})
