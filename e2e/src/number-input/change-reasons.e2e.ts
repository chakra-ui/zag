import { expect, type Page, test } from "../../_test"
import { NumberInputModel } from "@zag-js/testing/playwright"

let I: NumberInputModel

const incrementTrigger = (page: Page) => page.locator("[data-number-input-increment-trigger]")

// The example's report outputs
const seeTestIdText = (page: Page, id: string, text: string) => expect(page.getByTestId(id)).toHaveText(text)

const seeChangeReason = (page: Page, reason: string) => seeTestIdText(page, "reason", reason)

const seeCommitReason = (page: Page, reason: string) => seeTestIdText(page, "commit-reason", reason)

const seeCommitValue = (page: Page, value: string) => seeTestIdText(page, "commit-value", value)

const seeCommitCount = (page: Page, count: number) => seeTestIdText(page, "commits", String(count))

const seeFocusReports = (page: Page, reports: string) => seeTestIdText(page, "focus-reports", reports)

const seeInvalidCount = (page: Page, count: number) => seeTestIdText(page, "invalids", String(count))

const seeInvalidReport = (page: Page, report: string) => seeTestIdText(page, "invalid-report", report)

// Synthetic, so no pointerup or pointerleave follows, leaving cancel as the only way out
function pressIncrementWithTouch(page: Page) {
  return incrementTrigger(page).dispatchEvent("pointerdown", { button: 0, pointerType: "touch" })
}

function releaseIncrementWithTouch(page: Page) {
  return incrementTrigger(page).dispatchEvent("pointerup", { button: 0, pointerType: "touch" })
}

function cancelIncrementTouch(page: Page) {
  return incrementTrigger(page).dispatchEvent("pointercancel", { pointerType: "touch" })
}

async function pressIncrementThenCancelPointer(page: Page) {
  await incrementTrigger(page).dispatchEvent("pointerdown", { button: 0, pointerType: "mouse" })
  await incrementTrigger(page).dispatchEvent("pointercancel", { pointerType: "mouse" })
}

function fireContextMenu(page: Page) {
  return page.evaluate(() => {
    const event = new MouseEvent("contextmenu", { bubbles: true, cancelable: true })
    document.body.dispatchEvent(event)
    return event.defaultPrevented
  })
}

async function seeContextMenuIsSuppressed(page: Page) {
  expect(await fireContextMenu(page)).toBe(true)
}

async function dontSeeContextMenuIsSuppressed(page: Page) {
  expect(await fireContextMenu(page)).toBe(false)
}

test.describe("number input / change and commit reasons", () => {
  test.beforeEach(async ({ page }) => {
    I = new NumberInputModel({ page })
    await page.goto("/number-input/controlled")
  })

  test("should report why the value changed", async ({ page }) => {
    await I.fillInput("5")
    await seeChangeReason(page, "input-change")

    await I.focusInput()
    await I.pressKey("ArrowUp")
    await seeChangeReason(page, "keyboard")

    await I.clickIncrementTrigger()
    await seeChangeReason(page, "increment-trigger")

    // blur only reports a reason when it actually changes the value (max is 1000)
    await I.fillInput("5000")
    await I.blurInput()
    await seeChangeReason(page, "input-blur")
  })

  test("should end the press when the pointer is cancelled", async ({ page, ui }) => {
    await I.fillInput("5")
    await I.blurInput()
    await seeCommitCount(page, 1)

    // Without a pointercancel handler the interval keeps climbing on its own.
    await pressIncrementThenCancelPointer(page)
    await seeCommitCount(page, 2)
    const settled = await I.grabInputValue()
    await ui.wait(600)
    await I.seeInputValue(settled ?? "")
  })

  // Touch takes its own PRESS_UP branch, so the mouse tests above say nothing about it.
  test("should step and commit once when a touch taps a stepper", async ({ page }) => {
    await I.fillInput("5")
    await I.blurInput()
    await seeCommitCount(page, 1)

    await pressIncrementWithTouch(page)
    await releaseIncrementWithTouch(page)
    await I.seeInputValue("6")
    await seeCommitCount(page, 2)
    await seeCommitReason(page, "increment-trigger")
  })

  test("should not step when a touch on a stepper turns into a scroll", async ({ page }) => {
    await I.fillInput("5")
    await I.blurInput()
    await seeCommitCount(page, 1)

    await pressIncrementWithTouch(page)
    await cancelIncrementTouch(page)
    await I.seeInputValue("5")
    await seeCommitCount(page, 1)
  })

  test("should suppress the context menu only while a stepper is held", async ({ page }) => {
    await dontSeeContextMenuIsSuppressed(page)

    await pressIncrementWithTouch(page)
    await seeContextMenuIsSuppressed(page)

    await cancelIncrementTouch(page)
    await dontSeeContextMenuIsSuppressed(page)
  })

  test("should report focus and blur as they happen", async ({ page }) => {
    await I.focusInput()
    await seeFocusReports(page, "focus")

    await I.blurInput()
    await seeFocusReports(page, "focus,blur")
  })

  test("should report focus once when a stepper is pressed", async ({ page }) => {
    await I.clickIncrementTrigger()
    await seeFocusReports(page, "focus")
  })

  test("should not report focus when focusInputOnChange is off", async ({ page }) => {
    await page.getByTestId("toggle-focus-on-change").click()
    await I.clickIncrementTrigger()
    await seeFocusReports(page, "-")
  })

  test("should report the offending value when it goes out of range", async ({ page }) => {
    await I.focusInput()
    await I.fillInput("5000")

    // max is 1000, so this reports as soon as the value crosses it
    await seeInvalidCount(page, 1)
    await seeInvalidReport(page, "range-overflow:5000")
  })

  test("should not report again when clamping brings the value back in range", async ({ page }) => {
    await I.focusInput()
    await I.fillInput("5000")
    await seeInvalidCount(page, 1)

    // blur clamps to 1000, which is valid, so nothing further is reported
    await I.blurInput()
    await I.seeInputValue("1000")
    await seeInvalidCount(page, 1)
    await seeInvalidReport(page, "range-overflow:5000")
  })

  test("should report once when an out-of-range value is left unclamped", async ({ page }) => {
    await page.getByTestId("toggle-allow-out-of-range").click()

    await I.focusInput()
    await I.fillInput("5000")
    await seeInvalidCount(page, 1)

    // without clamping the value stays out of range, but it is the same violation
    await I.blurInput()
    await I.seeInputValue("5000")
    await seeInvalidCount(page, 1)
  })

  test("should not report a blur when Enter is pressed", async ({ page }) => {
    await I.focusInput()
    await I.fillInput("5")
    await seeFocusReports(page, "focus")

    await I.pressKey("Enter")
    await I.seeInputIsFocused()
    // the input never lost focus, so no blur should have been reported
    await seeFocusReports(page, "focus")
  })

  test("should commit a programmatic value change", async ({ page }) => {
    await I.fillInput("5")
    await I.blurInput()
    await seeCommitCount(page, 1)

    await page.getByTestId("api-set-value").click()
    await seeCommitCount(page, 2)
  })

  test("should commit the new value, not the previous one", async ({ page }) => {
    await I.fillInput("5")
    await I.blurInput()
    await seeCommitValue(page, "5")

    await I.focusInput()
    await I.pressKey("ArrowUp")
    await seeCommitValue(page, "6")

    await I.clickIncrementTrigger()
    await seeCommitValue(page, "7")
  })

  test("should not commit when focus leaves without a change", async ({ page }) => {
    await I.focusInput()
    await I.blurInput()
    await seeCommitCount(page, 0)

    await I.fillInput("5")
    await I.blurInput()
    await seeCommitCount(page, 1)

    // the value is still 5, so there is nothing new to commit
    await I.focusInput()
    await I.blurInput()
    await seeCommitCount(page, 1)
  })

  test("should not commit a step that is blocked at the max", async ({ page }) => {
    await I.focusInput()
    await I.pressKey("End")
    await I.seeInputValue("1000")
    await seeCommitCount(page, 1)

    // max is 1000, so these keys change nothing
    await I.pressKey("ArrowUp")
    await I.pressKey("End")
    await I.pressKey("PageUp")
    await I.blurInput()
    await seeCommitCount(page, 1)
  })

  test("should commit a clamped value only when it differs from the last commit", async ({ page }) => {
    await I.fillInput("1000")
    await I.blurInput()
    await seeCommitCount(page, 1)

    // 5000 clamps back to 1000, which was already committed
    await I.fillInput("5000")
    await I.blurInput()
    await I.seeInputValue("1000")
    await seeCommitCount(page, 1)
  })

  test("should commit once per settled interaction", async ({ page }) => {
    await I.fillInput("5")
    await I.blurInput()
    await seeCommitCount(page, 1)
    await seeCommitReason(page, "input-blur")

    // a scrub streams many steps but settles once, on release
    await I.dragScrubber({ x: 40, y: 0 })
    await seeCommitCount(page, 2)
    await seeCommitReason(page, "scrub")

    await I.clickIncrementTrigger()
    await seeCommitCount(page, 3)
    await seeCommitReason(page, "increment-trigger")
  })
})
