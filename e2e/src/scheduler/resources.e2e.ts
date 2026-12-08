import { SchedulerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { holdEvent } from "./_pointer"

let I: SchedulerModel

const resourceColumn = (page: Page, resource: string) =>
  page.locator(`[data-scheduler-day-column][data-resource='${resource}']`)

const resourceHeader = (page: Page, resource: string) =>
  page.locator(`[data-scheduler-column-header][data-resource='${resource}']`)

/** The resource of each drag preview on screen; every column renders a hidden one */
function visibleDragPreviewResources(page: Page) {
  return page
    .locator("[data-scheduler-drag-ghost]:not([hidden])")
    .evaluateAll((els) =>
      els.map((el) => el.closest("[data-scheduler-day-column]")?.getAttribute("data-resource") ?? ""),
    )
}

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
    await expect(resourceColumn(page, "amelia")).toBeVisible()
    await expect(resourceColumn(page, "brooke")).toBeVisible()
    await expect(resourceColumn(page, "chidi")).toBeVisible()
    await expect(resourceColumn(page, "dara")).toBeVisible()
  })

  test("scopes each event to its own resource column", async ({ page }) => {
    await I.seeEventInResource("r-1", "amelia")
    await I.seeEventInResource("r-2", "brooke")
    await I.seeEventInResource("r-3", "chidi")

    // an event must not leak into a sibling resource. Amelia holds the deliberate conflict pair.
    await expect(resourceColumn(page, "amelia").locator("[data-scheduler-event]")).toHaveCount(2)
    await expect(resourceColumn(page, "brooke").locator("[data-scheduler-event]")).toHaveCount(1)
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

  test("[pointer] the drag preview shows only in the dragged event's lane", async ({ page }) => {
    await holdEvent(page, I, "r-1", { x: 0, y: 60 })
    // amelia owns r-1, so the other lanes must stay clear
    expect(await visibleDragPreviewResources(page)).toEqual(["amelia"])
    await page.mouse.up()
  })

  test("[pointer] a disabled resource column does not start a slot selection", async ({ page }) => {
    const box = await resourceColumn(page, "dara").boundingBox()
    if (!box) throw new Error("missing column")
    await page.mouse.move(box.x + box.width / 2, box.y + 20)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width / 2, box.y + 80, { steps: 5 })
    await page.mouse.up()
    await expect(page.locator("[data-scheduler-root]")).not.toHaveAttribute("data-selecting-slot", "")
  })
})
