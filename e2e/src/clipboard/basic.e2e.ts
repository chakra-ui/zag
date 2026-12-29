import { ClipboardModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ClipboardModel

const url = "https://github.com/chakra-ui/zag"

test.describe("clipboard / basic", () => {
  test.beforeEach(async ({ page, ui }) => {
    I = new ClipboardModel({ page })
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"])
    await ui.installClock()
    await page.goto("/clipboard/basic")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("a click copies the value", async ({ ui }) => {
    await I.clickTrigger()
    await I.seeIsCopied()
    await ui.seeClipboardText(url)
  })

  test("Enter copies the value", async ({ ui }) => {
    await I.focusTrigger()
    await I.seeTriggerIsFocused()

    await I.pressKey("Enter")
    await I.seeIsCopied()
    await ui.seeClipboardText(url)
  })

  test("Space copies the value", async ({ ui }) => {
    await I.focusTrigger()

    await I.pressKey("Space")
    await I.seeIsCopied()
    await ui.seeClipboardText(url)
  })

  test("keeps focus on the trigger after copying", async () => {
    await I.focusTrigger()

    await I.pressKey("Enter")
    await I.seeIsCopied()
    await I.seeTriggerIsFocused()
  })

  test("swaps the indicator and the trigger's label once copied", async () => {
    await I.seeIndicator("Copy")
    await I.dontSeeIndicator("Copied!")
    await I.seeTriggerLabel("Copy to clipboard")

    await I.clickTrigger()
    await I.seeIndicator("Copied!")
    await I.dontSeeIndicator("Copy", { exact: true })
    await I.seeTriggerLabel("Copied to clipboard")
  })

  test("resets after the timeout and reports it", async ({ ui }) => {
    await ui.pauseClock()

    await I.clickTrigger()
    await I.seeIsCopied()

    await ui.advanceTime(2900)
    await I.seeIsCopied()

    await ui.advanceTime(200)
    await I.dontSeeIsCopied()
    await I.seeIndicator("Copy")
    await ui.see("copied,reset")
  })

  test("copying again restarts the timeout", async ({ ui }) => {
    await ui.pauseClock()

    await I.clickTrigger()
    await I.seeIsCopied()
    await ui.advanceTime(2000)

    await I.clickTrigger()
    await ui.see("copied,copied")

    // 4s after the first copy, but only 2s after the second
    await ui.advanceTime(2000)
    await I.seeIsCopied()

    await ui.advanceTime(1100)
    await I.dontSeeIsCopied()
  })

  test("focusing the input selects the whole value", async () => {
    await I.focusInput()
    await I.seeInputSelection({ start: 0, end: url.length })
  })

  test("clicking the label focuses the input", async () => {
    await I.clickLabel()
    await I.seeInputIsFocused()
    await I.seeInputSelection({ start: 0, end: url.length })
  })

  test("the input can't be edited", async () => {
    await I.focusInput()

    await I.type("abc")
    await I.seeInputValue(url)
  })

  test("copying from the input counts as copied", async ({ ui }) => {
    await I.focusInput()

    await I.pressKey("ControlOrMeta+c")
    await I.seeIsCopied()
    await ui.seeClipboardText(url)
  })
})
