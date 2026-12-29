import { NumberInputModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: NumberInputModel

// The example's report outputs
const seeTestIdText = (page: Page, id: string, text: string) => expect(page.getByTestId(id)).toHaveText(text)

const seeCommitValue = (page: Page, value: string) => seeTestIdText(page, "commit-value", value)

const seeCommitCount = (page: Page, count: number) => seeTestIdText(page, "commits", String(count))

test.describe("number input (controlled)", () => {
  test.beforeEach(async ({ page }) => {
    I = new NumberInputModel({ page })
    await page.goto("/number-input/controlled")
  })

  test("should show a value set by the parent", async ({ page }) => {
    await page.getByTestId("set-simple").click()
    await I.seeInputValue("50.25")
    await page.getByTestId("set-zero").click()
    await I.seeInputValue("0")
  })

  test("should empty the input when the parent sets null", async ({ page }) => {
    await page.getByTestId("set-simple").click()
    await page.getByTestId("clear-value").click()
    await I.seeInputValue("")
  })

  test("should round a parent value to the format's precision", async ({ page }) => {
    await page.getByTestId("precision-2").click()
    await page.getByTestId("set-decimal").click()
    await I.seeInputValue("123.46")
  })

  test("should reformat when the parent changes formatOptions", async ({ page }) => {
    await I.fillInput("5")
    await I.blurInput()
    await page.getByTestId("currency-format").click()
    await I.seeInputValue("$5.00")
  })

  test("should spin to the max and commit once on release", async ({ page }) => {
    await I.fillInput("998")
    await I.blurInput()
    await seeCommitCount(page, 1)
    await I.clickIncrementTrigger({ delay: 1000 })
    await I.seeInputValue("1000")
    await seeCommitCount(page, 2)
    await seeCommitValue(page, "1000")
  })
})
