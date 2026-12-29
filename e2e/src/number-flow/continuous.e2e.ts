import { expect, test } from "../../_test"
import { type RollReport, open, sample } from "./_utils"

/** Every track must always sit on a rendered cell: a blank digit is a hole in the number */
function seeNoBlankDigits(report: RollReport) {
  expect(report.blankFrames).toBe(0)
}

test.describe("number flow / continuous", () => {
  test.beforeEach(async ({ page }) => {
    await open(page, "/number-flow/continuous")
  })

  test("should never show a blank digit while spinning through intermediates", async ({ page }) => {
    // the page drives itself on an interval, so just watch it run
    const report = await sample(page, { settleMs: 10_000 })
    seeNoBlankDigits(report)
  })
})
