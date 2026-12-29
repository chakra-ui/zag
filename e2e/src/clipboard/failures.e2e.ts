import { ClipboardModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: ClipboardModel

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

test.describe("clipboard / failures", () => {
  test.beforeEach(async ({ page }) => {
    I = new ClipboardModel({ page })
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"])
    await page.goto("/clipboard/basic")
  })

  test("reports an error when writing is denied", async ({ page }) => {
    await denyClipboardWrite(page)

    await I.clickTrigger()
    await seeStatusReports(page, "error")
    await I.dontSeeIsCopied()
    await I.seeIndicator("Copy")
  })

  test("reports an error when the Clipboard API is missing", async ({ page }) => {
    await removeClipboardApi(page)

    await I.clickTrigger()
    await seeStatusReports(page, "error")
    await I.dontSeeIsCopied()
  })

  test("a failed copy clears an earlier copied state", async ({ page }) => {
    await I.clickTrigger()
    await I.seeIsCopied()

    await denyClipboardWrite(page)
    await I.clickTrigger()
    await seeStatusReports(page, "copied,error")
    await I.dontSeeIsCopied()
  })
})
