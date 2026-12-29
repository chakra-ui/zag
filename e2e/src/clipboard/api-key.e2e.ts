import { ClipboardModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: ClipboardModel

test.describe("clipboard / api-key", () => {
  test.beforeEach(async ({ page, ui }) => {
    I = new ClipboardModel({ page })
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"])
    await ui.installClock()
    await page.goto("/clipboard/api-key")
  })

  test("copies the new value after it changes", async ({ ui }) => {
    const oldKey = await I.grabValue()

    await ui.clickButton("Regenerate")
    await expect.poll(() => I.grabValue()).not.toBe(oldKey)

    await I.clickTrigger()
    await I.seeIsCopied()
    await ui.seeClipboardText((await I.grabValue())!)
  })

  test("a new value isn't marked as copied", async ({ ui }) => {
    // so the timeout can't clear it
    await ui.pauseClock()

    await I.clickTrigger()
    await I.seeIsCopied()

    await ui.clickButton("Regenerate")
    await I.dontSeeIsCopied()
    await I.seeTriggerLabel("Copy to clipboard")
  })
})
