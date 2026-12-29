import { ClipboardModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: ClipboardModel

const readClipboard = (page: Page) => page.evaluate(() => navigator.clipboard.readText())

/** Makes writing fail, like a denied permission */
const denyClipboardWrite = (page: Page) =>
  page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new DOMException("Write permission denied", "NotAllowedError"))
  })

/** Removes the Clipboard API, like a page served over plain http */
const removeClipboardApi = (page: Page) =>
  page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true })
  })

const seeStatusReports = (page: Page, reports: string) =>
  expect(page.getByRole("status", { name: "Status reports" })).toHaveText(reports)

async function seeCopied() {
  await I.seeIsCopied()
  await I.seeIndicator("Copied!")
  await I.dontSeeIndicator("Copy")
}

async function seeNotCopied() {
  await I.dontSeeIsCopied()
  await I.seeIndicator("Copy")
  await I.dontSeeIndicator("Copied!")
}

test.describe("clipboard", () => {
  test.beforeEach(async ({ page }) => {
    I = new ClipboardModel({ page })
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"])
    await page.goto("/clipboard/basic")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("should copy the value to the clipboard", async ({ page }) => {
    await I.clickTrigger()
    await seeCopied()
    expect(await readClipboard(page)).toBe("https://github.com/chakra-ui/zag")
  })

  test("should reset after the timeout and report it", async ({ page, controls }) => {
    await controls.num("timeout", "500")
    await I.clickTrigger()
    await seeCopied()
    await seeNotCopied()
    await seeStatusReports(page, "copied,reset")
  })

  test("should restart the timeout when copying again", async ({ controls, ui }) => {
    await controls.num("timeout", "1000")
    await I.clickTrigger()
    await ui.wait(700)
    await I.clickTrigger()
    // 1.4s after the first copy, but only 0.7s after the second
    await ui.wait(700)
    await seeCopied()
  })

  test("should mark a copy from the input as copied", async ({ page }) => {
    await I.focusInput()
    await I.pressKey("ControlOrMeta+c")
    await seeCopied()
    expect(await readClipboard(page)).toBe("https://github.com/chakra-ui/zag")
  })

  test("should not show copied when writing fails", async ({ page }) => {
    await denyClipboardWrite(page)
    await I.clickTrigger()
    await seeStatusReports(page, "error")
    await seeNotCopied()
  })

  test("should report an error when the Clipboard API is missing", async ({ page }) => {
    await removeClipboardApi(page)
    await I.clickTrigger()
    await seeStatusReports(page, "error")
    await seeNotCopied()
  })

  test("should focus on trigger", async () => {
    await I.focusTrigger()
    await I.seeTriggerIsFocused()
  })
})
