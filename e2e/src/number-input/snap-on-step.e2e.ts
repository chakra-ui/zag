import { test } from "../../_test"
import { NumberInputModel } from "@zag-js/testing/playwright"

let I: NumberInputModel

test.describe("number input / snapOnStep", () => {
  test.beforeEach(async ({ page, controls }) => {
    I = new NumberInputModel({ page })
    await page.goto("/number-input/basic")
    await controls.bool("snapOnStep")
  })

  test("should step to the next step, not past it", async () => {
    await I.fillInput("5.5")
    await I.pressKey("ArrowUp")
    await I.seeInputValue("6")

    await I.fillInput("5.5")
    await I.pressKey("ArrowDown")
    await I.seeInputValue("5")
  })

  test("should keep stepping by whole steps once on the grid", async () => {
    await I.fillInput("6")
    await I.pressKey("ArrowUp")
    await I.seeInputValue("7")
    await I.pressKey("ArrowDown")
    await I.pressKey("ArrowDown")
    await I.seeInputValue("5")
  })

  test("should reach a max that is not on a step", async ({ controls }) => {
    await controls.num("max", "9.5")
    await I.fillInput("9")
    await I.pressKey("ArrowUp")
    await I.seeInputValue("9.5")
  })

  test("should reach a min that is not on a step", async ({ controls }) => {
    await controls.num("min", "0.5")
    await I.fillInput("1")
    await I.pressKey("ArrowDown")
    await I.seeInputValue("0.5")
  })
})
