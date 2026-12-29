import { ColorPickerModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"
import { addOutsideButton, pressOutsideButton, seeOutsideClicks } from "../../_utils"
import { ScrollLockModel } from "../../models/scroll-lock.model"

let I: ColorPickerModel

test.describe("color-picker / modal", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/basic")
    await addOutsideButton(page)
  })

  test("non-modal: a press outside closes the picker and reaches the page", async ({ page }) => {
    const lock = new ScrollLockModel({ page })

    await I.clickTrigger()
    await I.seeContent()
    await lock.dontSeeIsLocked()

    await pressOutsideButton(page)
    await I.dontSeeContent()
    await seeOutsideClicks(page, 1)
  })

  test("modal: locks scroll while open", async ({ page, controls }) => {
    const lock = new ScrollLockModel({ page })
    await controls.bool("modal", true)

    await I.clickTrigger()
    await I.seeContent()
    await lock.seeIsLocked()

    await I.pressKey("Escape")
    await I.dontSeeContent()
    await lock.dontSeeIsLocked()
  })

  test("modal: a press outside only closes the picker", async ({ page, controls }) => {
    await controls.bool("modal", true)

    await I.clickTrigger()
    await I.seeContent()

    await pressOutsideButton(page)
    await I.dontSeeContent()
    await seeOutsideClicks(page, 0)
    await I.seeTriggerIsFocused()
  })

  test("modal: the picker stays usable", async ({ controls }) => {
    await controls.bool("modal", true)

    await I.clickTrigger()
    await I.clickSwatchTrigger()
    await I.seeChannelInputValue("hex", "#F47373")
  })

  test("modal: the page is usable again after the picker closes", async ({ page, controls }) => {
    await controls.bool("modal", true)

    await I.clickTrigger()
    await I.pressKey("Escape")
    await I.dontSeeContent()

    await pressOutsideButton(page)
    await seeOutsideClicks(page, 1)
  })
})
