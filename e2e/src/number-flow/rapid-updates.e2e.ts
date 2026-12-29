import { expect, test, type Page } from "../../_test"
import { type RollReport, open, sample } from "./_utils"

function rageClick(page: Page, name: string, times: number, delayMs = 50) {
  return sample(page, { click: name, times, delayMs })
}

/** Every track must always sit on a rendered cell: a blank digit is a hole in the number */
function seeNoBlankDigits(report: RollReport) {
  expect(report.blankFrames).toBe(0)
}

/** A digit may take the short way round, but never spins back through a whole cycle */
function seeNoFullCycleBackspin(report: RollReport) {
  expect(report.backspins).toEqual([])
}

function seeSettledOn(report: RollReport) {
  expect(report.state).toBe("idle")
  expect(report.rendered).toBe(report.label)
}

test.describe("number flow / rapid updates", () => {
  test.beforeEach(async ({ page }) => {
    await open(page, "/number-flow/basic")
  })

  test("should never show a blank digit", async ({ page }) => {
    const report = await rageClick(page, "Randomize", 30, 45)
    seeNoBlankDigits(report)
    seeSettledOn(report)
  })

  test("should never spin back through a whole cycle", async ({ page }) => {
    const report = await rageClick(page, "Increment", 30, 45)
    seeNoFullCycleBackspin(report)
    seeSettledOn(report)
  })

  test("should hold both when every digit rolls up", async ({ page, controls }) => {
    // forcing every digit to roll up is what walks a counter off the end of the strip
    await controls.select("spinMode", "increasing")
    const report = await rageClick(page, "Increment", 40, 45)
    seeNoBlankDigits(report)
    seeNoFullCycleBackspin(report)
    seeSettledOn(report)
  })

  test("should hold when mixing directions", async ({ page }) => {
    const up = await rageClick(page, "Increment", 12, 45)
    seeNoBlankDigits(up)
    const down = await rageClick(page, "Decrement", 12, 45)
    seeNoBlankDigits(down)
    seeSettledOn(down)
  })
})
