import { NumberFlowModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { open, grabRendered, waitForSettled, sample } from "./_utils"

let I: NumberFlowModel

async function seeRenderedValueMatchesLabel(page: Page) {
  expect(await grabRendered(page)).toBe(await I.grabValueText())
}

async function seeValue(page: Page, value: string) {
  await I.seeValueText(value)
  expect(await grabRendered(page)).toBe(value)
}

async function clickAndSettle(page: Page, name: string) {
  await page.getByRole("button", { name }).first().click()
  await waitForSettled(page)
}

function seeAnimationCounts(page: Page, started: number, completed: number) {
  return expect(page.getByTestId("animations")).toHaveText(`animations: ${started} started / ${completed} completed`)
}

function rageClick(page: Page, name: string, times: number, delayMs = 50) {
  return sample(page, { click: name, times, delayMs })
}

test.describe("number flow", () => {
  test.beforeEach(async ({ page }) => {
    I = new NumberFlowModel({ page })
    await open(page, "/number-flow/basic")
  })

  test("should have no accessibility violation", async () => {
    await I.checkAccessibility()
  })

  test("should render the initial value", async ({ page }) => {
    await seeValue(page, "1,234")
    await I.dontSeeIsSpinning()
  })

  test("should roll to the new value", async ({ page }) => {
    await clickAndSettle(page, "Increment")
    await seeRenderedValueMatchesLabel(page)
    await I.dontSeeIsSpinning()
  })

  test("should reset to zero", async ({ page }) => {
    await clickAndSettle(page, "Reset")
    await seeValue(page, "0")
  })

  test("should mark the roll direction for the whole roll", async ({ page, ui }) => {
    await ui.clickButton("Increment")
    await I.seeIsSpinning()
    await I.seeTrend("up")
    await waitForSettled(page)

    await ui.clickButton("Decrement")
    await I.seeIsSpinning()
    await I.seeTrend("down")
  })

  test("should report one animation per roll", async ({ page }) => {
    await seeAnimationCounts(page, 0, 0)
    await clickAndSettle(page, "Increment")
    await seeAnimationCounts(page, 1, 1)
  })

  test("should count a burst of clicks as a single animation", async ({ page }) => {
    await rageClick(page, "Increment", 15)
    await seeAnimationCounts(page, 1, 1)
  })
})
