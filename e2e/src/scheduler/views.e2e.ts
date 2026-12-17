import { SchedulerModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: SchedulerModel

test.describe("scheduler / views", () => {
  test.beforeEach(async ({ page }) => {
    I = new SchedulerModel({ page })
    await page.goto("/scheduler/views")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("starts in the week view", async () => {
    await I.seeView("week")
  })

  test("[pointer] selecting a view switches to it", async () => {
    await I.selectView("month")
    await I.seeView("month")
    await I.selectView("day")
    await I.seeView("day")
  })

  test("[keyboard] selecting a view switches to it", async () => {
    await I.selectView("month", { interactionType: "keyboard" })
    await I.seeView("month")
  })

  test("[pointer] the header title follows the view", async () => {
    const week = await I.grabHeaderTitle()
    await I.selectView("month")
    expect(await I.grabHeaderTitle()).not.toEqual(week)
  })

  test("[pointer] next moves the day view by a day", async () => {
    await I.selectView("day")
    const before = await I.grabHeaderTitle()
    await I.clickNextTrigger()
    expect(await I.grabHeaderTitle()).not.toEqual(before)
    await I.clickPreviousTrigger()
    expect(await I.grabHeaderTitle()).toEqual(before)
  })
})
