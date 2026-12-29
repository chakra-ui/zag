import { ComboboxModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"
import { delayFrames } from "../../_utils"

let I: ComboboxModel

test.describe("combobox / controlled refused", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/controlled-refused")
    await I.seeInputValue("React")
  })

  test("a refused pick keeps the selected item's text", async () => {
    await I.clickTrigger()
    await I.clickItem("Vue")

    await I.dontSeeContent()
    await I.seeInputValue("React")
  })

  test("a refused clear keeps the selected item's text", async () => {
    await I.clickClearTrigger()

    await I.seeInputValue("React")
  })

  test("late frames: text composed right after a refused clear is kept", async ({ page, ui }) => {
    await delayFrames(page, 300)

    await I.clickClearTrigger()
    await page.getByRole("combobox").focus()
    await I.setComposition("s")

    await ui.seeKeepsValue(page.getByRole("combobox"), "s")
  })

  test("late frames: keys typed right after a clear reach the input", async ({ page }) => {
    await I.clickTrigger()
    await I.clickItem("Solid")
    await I.seeInputValue("Solid")

    await page.getByRole("combobox").blur()
    await delayFrames(page, 300)

    await I.clickClearTrigger()
    await page.keyboard.type("so")

    await I.seeInputValue("so")
  })

  test("late frames: keys typed right after a clear with the list open reach the input", async ({ page }) => {
    await I.clickTrigger()
    await I.seeContent()

    await page.getByRole("combobox").blur()
    await delayFrames(page, 300)

    await I.clickClearTrigger()
    await page.keyboard.type("so")

    await I.seeInputValue("so")
  })

  test("an accepted pick shows its text", async () => {
    await I.clickTrigger()
    await I.clickItem("Solid")

    await I.seeInputValue("Solid")
  })
})
