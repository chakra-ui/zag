import { DialogModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

const openState = "[data-testid=open-state]"
const openChangeLog = "[data-testid=open-change-log]"

let I: DialogModel

test.describe("dialog / set open", () => {
  test.beforeEach(async ({ page }) => {
    I = new DialogModel({ locator: page.getByRole("dialog") })
    await page.goto("/dialog/set-open")
  })

  test("opens and closes through the api", async ({ page }) => {
    await page.click("[data-testid=set-open]")
    await I.seeContent()

    await page.click("[data-testid=content-set-closed]")
    await I.dontSeeContent()
    await expect(page.locator(openChangeLog)).toHaveText("true,false")
  })

  test("returns focus to the element focused before it opened", async ({ page }) => {
    await page.click("[data-testid=set-open]")
    await I.seeContent()

    await page.click("[data-testid=content-set-closed]")
    await I.dontSeeContent()
    await expect(page.locator("[data-testid=set-open]")).toBeFocused()
  })

  test("closes when setOpen(false) follows setOpen(true) in the same tick", async ({ page }) => {
    await page.click("[data-testid=open-then-close]")

    await expect(page.locator(openState)).toHaveText("false")
    await I.dontSeeContent()
    await expect(page.locator(openChangeLog)).toHaveText("")
  })

  test("opens when setOpen(true) follows setOpen(false) in the same tick", async ({ page }) => {
    await page.click("[data-testid=close-then-open]")

    await expect(page.locator(openState)).toHaveText("true")
    await I.seeContent()
    await expect(page.locator(openChangeLog)).toHaveText("true")
  })

  test("invokes onOpenChange once when setOpen is repeated", async ({ page }) => {
    await page.click("[data-testid=open-repeatedly]")

    await expect(page.locator(openState)).toHaveText("true")
    await expect(page.locator(openChangeLog)).toHaveText("true")
  })

  test("doesn't invoke onOpenChange when closing an already closed dialog", async ({ page }) => {
    await page.click("[data-testid=set-closed]")
    await page.click("[data-testid=set-closed]")

    await expect(page.locator(openState)).toHaveText("false")
    await expect(page.locator(openChangeLog)).toHaveText("")
  })
})
