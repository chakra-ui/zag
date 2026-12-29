import { DialogModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"
import { dropFocusedElement } from "../../_utils"

let parentDialog: DialogModel
let childDialog: DialogModel

test.describe("dialog", () => {
  test.beforeEach(async ({ page }) => {
    parentDialog = new DialogModel({ locator: page.getByTestId("trigger-1"), name: "1" })
    childDialog = new DialogModel({ locator: page.getByTestId("trigger-2"), name: "2" })
    await page.goto("/dialog/nested")
  })

  test("should have no accessibility violation", async () => {
    await parentDialog.clickTrigger()
    await parentDialog.checkAccessibility()
  })

  test("should focus on close button when dialog is open", async () => {
    await parentDialog.clickTrigger()
    await parentDialog.seeCloseTriggerIsFocused()
  })

  test("should close modal on escape", async () => {
    await parentDialog.clickTrigger()
    await parentDialog.seeCloseTriggerIsFocused()
    await parentDialog.pressKey("Escape")

    await parentDialog.dontSeeContent()
    await parentDialog.seeTriggerIsFocused()
  })

  test("[nested] should focus close button", async () => {
    await parentDialog.clickTrigger()
    await childDialog.clickTrigger({ delay: 17 })

    await childDialog.seeCloseTriggerIsFocused()
  })

  test("[nested] should close parent modal from child", async ({ page }) => {
    await parentDialog.clickTrigger()
    await childDialog.clickTrigger({ delay: 17 })

    await page.click("[data-testid=special-close]")

    await childDialog.dontSeeContent()
    await parentDialog.dontSeeContent()
    await parentDialog.seeTriggerIsFocused()
  })

  test.fixme("[nested] focus return to child dialog trigger", async () => {
    await parentDialog.clickTrigger()
    await childDialog.clickTrigger({ delay: 17 })

    await childDialog.pressKey("Escape")
    await childDialog.seeTriggerIsFocused()
  })
})

test.describe("dialog / nested premounted", () => {
  test.skip(!!process.env.FRAMEWORK && process.env.FRAMEWORK !== "react", "React example")

  test.beforeEach(async ({ page }) => {
    await page.goto("/dialog/nested-premounted")
  })

  test("should expose only the topmost dialog to assistive technology", async ({ page }) => {
    // role queries don't treat `inert` as hidden, so drop dialogs under inert content
    const dialog = (name: string) =>
      page.getByRole("dialog", { name }).filter({ visible: true }).and(page.locator(":not([inert] *, [inert])"))

    await page.locator("[data-testid='trigger-1']").click()
    await page.locator("[data-testid='trigger-2']").click()
    await expect(dialog("Dialog 2")).toBeVisible()
    await expect(dialog("Dialog 1")).toHaveCount(0)

    await page.locator("[data-testid='open-3']").click()
    await expect(dialog("Dialog 3")).toBeVisible()
    await expect(dialog("Dialog 2")).toHaveCount(0)

    await page.keyboard.press("Escape")
    await expect(dialog("Dialog 2")).toBeVisible()
    await expect(dialog("Dialog 1")).toHaveCount(0)

    await page.keyboard.press("Escape")
    await expect(dialog("Dialog 1")).toBeVisible()

    await page.keyboard.press("Escape")
    await expect(page.locator("[inert]")).toHaveCount(0)
  })

  test("should expose a menu opened from inside the dialog", async ({ page }) => {
    await page.locator("[data-testid='trigger-1']").click()
    await page.locator("[data-testid='menu-trigger']").click()
    await expect(page.getByRole("menu")).toBeVisible()
    await expect(page.getByRole("menuitem", { name: "Rename" })).toBeVisible()
  })
})

test.describe("dialog / focus recovery", () => {
  test.beforeEach(async ({ page }) => {
    parentDialog = new DialogModel({ locator: page.getByTestId("trigger-1"), name: "1" })
    await page.goto("/dialog/nested")
  })

  test("removing the focused element keeps focus in the dialog", async ({ page }) => {
    await parentDialog.clickTrigger()
    await parentDialog.seeCloseTriggerIsFocused()
    await dropFocusedElement(page, "remove")
    await parentDialog.seeContent()
    await parentDialog.seeFocusInside()
  })

  test("hiding the focused element keeps focus in the dialog", async ({ page }) => {
    await parentDialog.clickTrigger()
    await parentDialog.seeCloseTriggerIsFocused()
    await dropFocusedElement(page, "hide")
    await parentDialog.seeContent()
    await parentDialog.seeFocusInside()
  })
})
