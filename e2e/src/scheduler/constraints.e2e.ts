import { SchedulerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { holdEvent } from "./_pointer"

let I: SchedulerModel

const dropLog = (page: Page) => page.getByTestId("drop-log")

/** Half the grid's height, enough to leave business hours from the first event */
async function aboveBusinessHours(page: Page) {
  const grid = await page.locator("[data-scheduler-grid]").boundingBox()
  if (!grid) throw new Error("missing grid")
  return { x: 0, y: -(grid.height / 2) }
}

test.describe("scheduler / drop constraints", () => {
  test.beforeEach(async ({ page }) => {
    I = new SchedulerModel({ page })
    await page.goto("/scheduler/constraints")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("a position inside business hours stays valid", async ({ page }) => {
    await holdEvent(page, I, "1", { x: 0, y: 40 })
    await I.dontSeeEventIsInvalid("1")
    await page.mouse.up()
    await expect(dropLog(page)).toHaveText("drop:1")
  })

  test("[pointer] dragging above business hours marks the event invalid", async ({ page }) => {
    await holdEvent(page, I, "1", await aboveBusinessHours(page))
    await I.seeEventIsInvalid("1")
  })

  test("[pointer] releasing on an invalid position does not move the event", async ({ page }) => {
    const before = await I.grabEventBox("1")
    if (!before) throw new Error("missing box")

    await holdEvent(page, I, "1", await aboveBusinessHours(page))
    await I.seeEventIsInvalid("1")
    await page.mouse.up()

    await expect(dropLog(page)).toHaveText("")
    const after = await I.grabEventBox("1")
    expect(after?.y).toBeCloseTo(before.y, 0)
  })

  test("[keyboard] escape during an invalid drag restores the event", async ({ page }) => {
    const before = await I.grabEventBox("1")
    if (!before) throw new Error("missing box")

    await holdEvent(page, I, "1", await aboveBusinessHours(page))
    await I.pressKey("Escape")
    await page.mouse.up()

    await I.dontSeeEventIsDragging("1")
    const after = await I.grabEventBox("1")
    expect(after?.y).toBeCloseTo(before.y, 0)
  })
})
