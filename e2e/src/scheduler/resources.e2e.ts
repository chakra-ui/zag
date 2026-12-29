import { SchedulerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: SchedulerModel

const resourceHeader = (page: Page, resource: string) =>
  page.locator(`[data-scheduler-column-header][data-resource='${resource}']`)

test.describe("scheduler / resources", () => {
  test.beforeEach(async ({ page }) => {
    I = new SchedulerModel({ page })
    await page.goto("/scheduler/resources")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("renders one column per resource", async ({ page }) => {
    await expect(page.locator("[data-scheduler-day-column]")).toHaveCount(4)
    await expect(page.locator("[data-scheduler-day-column][data-resource='amelia']")).toBeVisible()
    await expect(page.locator("[data-scheduler-day-column][data-resource='brooke']")).toBeVisible()
    await expect(page.locator("[data-scheduler-day-column][data-resource='chidi']")).toBeVisible()
    await expect(page.locator("[data-scheduler-day-column][data-resource='dara']")).toBeVisible()
  })

  test("scopes each event to its own resource column", async ({ page }) => {
    await I.seeEventInResource({ id: "r-1", resource: "amelia" })
    await I.seeEventInResource({ id: "r-2", resource: "brooke" })
    await I.seeEventInResource({ id: "r-3", resource: "chidi" })

    // an event must not leak into a sibling resource. Amelia holds the deliberate conflict pair.
    await expect(
      page.locator("[data-scheduler-day-column][data-resource='amelia'] [data-scheduler-event]"),
    ).toHaveCount(2)
    await expect(
      page.locator("[data-scheduler-day-column][data-resource='brooke'] [data-scheduler-event]"),
    ).toHaveCount(1)
  })

  test("marks a disabled resource column", async () => {
    await I.seeResourceIsDisabled("dara")
  })

  test("column headers carry their resource", async ({ page }) => {
    await expect(resourceHeader(page, "amelia")).toHaveText("Amelia Stone")
    await expect(resourceHeader(page, "brooke")).toHaveText("Brooke Chen")
  })

  test("[pointer] dragging within a resource reports that resource", async ({ page }) => {
    await I.dragEvent("r-1", { x: 0, y: 60 })
    await expect(page.getByTestId("drop-log")).toContainText("drop:r-1:amelia")
  })

  test("[pointer] the drag preview shows only in the dragged event's lane", async () => {
    await I.dragEvent("r-1", { x: 0, y: 60 }, { release: false })
    // amelia owns r-1, so the other lanes must stay clear
    expect(await I.grabDragPreviewResources()).toEqual(["amelia"])
    await I.releasePointer()
  })

  test("[pointer] a disabled resource column does not start a slot selection", async () => {
    await I.selectSlot({ resource: "dara", from: 20, to: 80 })
    await I.dontSeeSelectingSlot()
  })
})
