import { ToastModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: ToastModel

function seeToastOnSide(page: Page, side: "left" | "right") {
  return expect
    .poll(async () => {
      const box = await I.grabToastBox()
      if (!box) return "none"
      return box.x + box.width / 2 < page.viewportSize()!.width / 2 ? "left" : "right"
    })
    .toBe(side)
}

test.describe("toast / rtl", () => {
  test.beforeEach(async ({ page }) => {
    // The page renders a group per placement; only one has a toast
    I = new ToastModel({ locator: page.locator("[data-toast-group]:has([data-toast-root])") })
    await page.goto("/toast/rtl")
  })

  test("a start placement sits on the right and swipes away to the right", async ({ page }) => {
    await page.getByRole("button", { name: "Show at start" }).click()
    await seeToastOnSide(page, "right")

    await I.dragToast({ x: -80 })
    await I.seeToastIsAtRest()

    await I.dragToast({ x: 80 })
    await expect(page.locator("[data-toast-root]")).toHaveCount(0)
  })

  test("an end placement sits on the left and swipes away to the left", async ({ page }) => {
    await page.getByRole("button", { name: "Show at end" }).click()
    await seeToastOnSide(page, "left")

    await I.dragToast({ x: 80 })
    await I.seeToastIsAtRest()

    await I.dragToast({ x: -80 })
    await expect(page.locator("[data-toast-root]")).toHaveCount(0)
  })

  test("an end placement moves to the right in ltr", async ({ page }) => {
    await page.getByRole("button", { name: "Show at end" }).click()
    await page.getByRole("checkbox", { name: "RTL" }).uncheck()
    await seeToastOnSide(page, "right")
  })
})
