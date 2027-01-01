import { DialogModel, PopoverModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let outerDialog: DialogModel
let popover: PopoverModel
let innerDialog: DialogModel

test.describe("dialog / popover nested", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/dialog/popover-nested")

    // The page repeats its button names, so start from the first section and go by what's open
    outerDialog = new DialogModel({ locator: page.locator("section").first(), name: "outer" })
    popover = new PopoverModel({ locator: page.getByRole("dialog", { name: "Dialog" }).first(), name: "popover" })
    innerDialog = new DialogModel({ locator: page.getByRole("dialog", { name: "Popover" }), name: "inner" })

    await outerDialog.clickTrigger()
    await popover.clickTrigger()
    await innerDialog.clickTrigger()
    await innerDialog.seeFocusInside()
  })

  test("Escape closes one layer at a time", async () => {
    await innerDialog.pressKey("Escape")
    await innerDialog.dontSeeContent()
    await innerDialog.seeTriggerIsFocused()

    await popover.pressKey("Escape")
    await popover.dontSeeContent()
    await popover.seeTriggerIsFocused()

    await outerDialog.pressKey("Escape")
    await outerDialog.dontSeeContent()
    await outerDialog.seeTriggerIsFocused()
  })

  test("a press outside the inner dialog leaves the popover and outer dialog open", async () => {
    await innerDialog.clickOutside()

    await innerDialog.dontSeeContent()
    await popover.seeContent()
    await outerDialog.seeContent()
  })
})
