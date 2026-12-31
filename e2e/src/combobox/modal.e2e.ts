import { ComboboxModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"
import { addOutsideButton, pressOutsideButton, seeOutsideClicks } from "../../_utils"
import { ScrollLockModel } from "../../models/scroll-lock.model"

let I: ComboboxModel

test.describe("combobox / modal", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/basic")
    await addOutsideButton(page)
  })

  test("non-modal: a press outside closes the list and reaches the page", async ({ page }) => {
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

  test("modal: a press outside only closes the list", async ({ page, controls }) => {
    await controls.bool("modal", true)

    await I.clickTrigger()
    await I.seeContent()

    await pressOutsideButton(page)
    await I.dontSeeContent()
    await seeOutsideClicks(page, 0)
  })

  test("modal: the input stays usable", async ({ controls }) => {
    await controls.bool("modal", true)

    await I.clickTrigger()
    await I.seeContent()

    await I.clickInput()
    await I.seeContent()

    await I.type("mal")
    await I.seeItem("Malawi")
    await I.seeInputIsFocused()
  })

  test("modal: the trigger still closes the list", async ({ controls }) => {
    await controls.bool("modal", true)

    await I.clickTrigger()
    await I.seeContent()

    await I.clickTrigger()
    await I.dontSeeContent()
  })

  test("modal: the clear trigger stays usable", async ({ controls }) => {
    await controls.bool("modal", true)

    await I.focusInput()
    await I.type("mal")
    await I.pressKey("Enter")
    await I.seeInputValue("Malawi")

    await I.clickTrigger()
    await I.seeContent()

    await I.clickClearTrigger()
    await I.seeInputValue("")
  })

  test("modal: the page is usable again after the list closes", async ({ page, controls }) => {
    await controls.bool("modal", true)

    await I.clickTrigger()
    await I.pressKey("Escape")
    await I.dontSeeContent()

    await pressOutsideButton(page)
    await seeOutsideClicks(page, 1)
  })
})
