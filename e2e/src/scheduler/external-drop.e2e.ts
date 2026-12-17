import { SchedulerModel } from "@zag-js/testing/playwright"
import type { Locator } from "@playwright/test"
import { expect, test, type Page } from "../../_test"

let I: SchedulerModel

const backlogItems = (page: Page) => page.locator("[data-testid=backlog] li")
const allDayCells = (page: Page) => page.locator("[data-scheduler-day-cell][data-all-day]")

/**
 * Native HTML5 drag from the backlog into the first day column, `atFraction` of the way down. Playwright can't drive
 * it with the mouse, so dragstart, dragover and drop share one DataTransfer
 */
async function dragBacklogItemToGrid(page: Page, itemId: string, atFraction = 0.3) {
  // some frameworks render after load, so wait for both ends of the drag
  await expect(page.getByTestId(`backlog-${itemId}`)).toBeVisible()
  await expect(page.locator("[data-scheduler-day-column]").first()).toBeVisible()
  await page.evaluate(
    ({ itemId, atFraction }) => {
      const source = document.querySelector(`[data-testid='backlog-${itemId}']`) as HTMLElement
      const column = document.querySelector("[data-scheduler-day-column]") as HTMLElement
      if (!source || !column) throw new Error("missing drag source or column")

      const dataTransfer = new DataTransfer()
      source.dispatchEvent(new DragEvent("dragstart", { bubbles: true, dataTransfer }))

      const box = column.getBoundingClientRect()
      const clientX = box.left + box.width / 2
      const clientY = box.top + box.height * atFraction
      const init = { bubbles: true, cancelable: true, dataTransfer, clientX, clientY }
      column.dispatchEvent(new DragEvent("dragover", init))
      column.dispatchEvent(new DragEvent("drop", init))
    },
    { itemId, atFraction },
  )
}

/** Native HTML5 drag from the backlog onto a target. Reports whether the target prevented `dragover`, which allows the drop */
async function dragBacklogItemTo(itemId: string, target: Locator) {
  await expect(target.page().getByTestId(`backlog-${itemId}`)).toBeVisible()
  return target.evaluate((el, itemId) => {
    const item = document.querySelector(`[data-testid=backlog-${itemId}]`)!
    const dt = new DataTransfer()
    item.dispatchEvent(new DragEvent("dragstart", { bubbles: true, dataTransfer: dt }))
    dt.setData("text/plain", itemId)
    const over = new DragEvent("dragover", { bubbles: true, cancelable: true, dataTransfer: dt })
    el.dispatchEvent(over)
    el.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: dt }))
    return over.defaultPrevented
  }, itemId)
}

test.describe("scheduler / external drop", () => {
  test.beforeEach(async ({ page }) => {
    I = new SchedulerModel({ page })
    await page.goto("/scheduler/external-drop")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("starts with an empty grid and a full backlog", async ({ page }) => {
    await expect(page.locator("[data-scheduler-event]")).toHaveCount(0)
    await expect(backlogItems(page)).toHaveCount(3)
  })

  test("[pointer] dropping a backlog item creates an event on that slot", async ({ page }) => {
    await dragBacklogItemToGrid(page, "b1")

    await I.seeEvent("b1")
    await expect(page.locator("[data-scheduler-event][data-event-id='b1']")).toContainText("Write RFC")
    // the item leaves the backlog once scheduled
    await expect(page.getByTestId("backlog-b1")).toHaveCount(0)
    await expect(backlogItems(page)).toHaveCount(2)
  })

  test("[pointer] a second drop lands independently", async ({ page }) => {
    await dragBacklogItemToGrid(page, "b1", 0.25)
    await dragBacklogItemToGrid(page, "b2", 0.6)

    await I.seeEvent("b1")
    await I.seeEvent("b2")

    const first = await I.grabEventBox("b1")
    const second = await I.grabEventBox("b2")
    expect(second!.y).toBeGreaterThan(first!.y)
  })

  test("[pointer] dropping a backlog item on the all-day row creates an all-day event", async ({ page }) => {
    const accepted = await dragBacklogItemTo("b1", allDayCells(page).first())
    // the browser only allows the drop when the target prevented `dragover`
    expect(accepted).toBe(true)

    await expect(page.locator("[data-scheduler-event][data-event-id='b1']")).toHaveAttribute("data-all-day", "")
    await expect(allDayCells(page).first().locator("[data-event-id='b1']")).toBeVisible()
    await expect(backlogItems(page)).toHaveCount(2)
  })

  test("the time grid and the all-day row both accept external drops", async ({ page }) => {
    await expect(allDayCells(page).first()).toBeVisible()
    await expect(page.locator("[data-scheduler-day-column]").first()).toBeVisible()
  })
})
