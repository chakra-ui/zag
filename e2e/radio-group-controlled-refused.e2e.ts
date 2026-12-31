import { test } from "./_test"
import { RadioGroupModel } from "./models/radio-group.model"

let I: RadioGroupModel

test.describe("radio-group / controlled-refused", () => {
  test.beforeEach(async ({ page }) => {
    I = new RadioGroupModel(page)
    await I.goto("/radio-group/controlled-refused")
  })

  test("submits the current value after a refused pick", async () => {
    await I.clickOption("Enterprise")
    await I.seeOptionIsChecked("Free")
    await I.clickButton("Save plan")
    await I.seeSubmitted("free")
  })

  test("submits an accepted pick", async () => {
    await I.clickOption("Pro")
    await I.seeOptionIsChecked("Pro")
    await I.clickButton("Save plan")
    await I.seeSubmitted("pro")
  })

  test("submits the accepted value when a later pick is refused", async () => {
    await I.clickOption("Pro")
    await I.clickOption("Enterprise")
    await I.seeOptionIsChecked("Pro")
    await I.clickButton("Save plan")
    await I.seeSubmitted("pro")
  })

  test("submits the current value when an arrow key pick is refused", async () => {
    await I.clickOption("Pro")
    await I.seeOptionIsChecked("Pro")
    await I.pressKey("ArrowDown")
    await I.seeOptionIsChecked("Pro")
    await I.clickButton("Save plan")
    await I.seeSubmitted("pro")
  })
})
