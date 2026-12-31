import { PopoverModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { dropFocusedElement } from "../../_utils"

const link = (page: Page) => page.getByRole("link", { name: /link/i })

let I: PopoverModel

test.describe("popover", () => {
  test.beforeEach(async ({ page }) => {
    I = new PopoverModel({ page })
    await page.goto("/popover/basic")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("should move focus inside the popover content to the first focusable element by default", async ({ page }) => {
    await I.clickTrigger()
    await I.seeContent()
    await expect(link(page)).toBeFocused()
  })

  test("[initialFocusEl=false] leaves focus on the trigger", async ({ controls }) => {
    await controls.bool("initialFocusEl", false)
    await I.clickTrigger()
    await I.seeContent()
    await I.seeTriggerIsFocused()
  })

  test("[initialFocusEl=false / modal] focuses the content, since the page behind it is inert", async ({
    controls,
  }) => {
    await controls.bool("modal", true)
    await controls.bool("initialFocusEl", false)
    await I.clickTrigger()
    await I.seeContent()
    await I.seeContentIsFocused()
  })

  test("[initialFocusEl=false] opening from a text selection leaves focus outside", async ({ page }) => {
    test.skip(!!process.env.FRAMEWORK && process.env.FRAMEWORK !== "react", "React example")
    await page.goto("/popover/selection")

    await page.getByText(/^Lorem ipsum dolor/).dblclick({ position: { x: 18, y: 14 } })

    // Anchored to the selection, not a trigger, so the model can't reach the content
    await expect(page.locator("[data-popover-content]")).toBeVisible()
    await expect(page.getByRole("button", { name: "Save" })).not.toBeFocused()
    await expect.poll(() => page.evaluate(() => window.getSelection()?.toString())).toBe("Lorem")
  })

  test("[finalFocusEl=false] closing with Escape skips focus restoration", async ({ page }) => {
    test.skip(!!process.env.FRAMEWORK && process.env.FRAMEWORK !== "react", "React example")
    await page.goto("/popover/sibling-dialog")

    const trigger = page.getByTestId("toggletip-trigger")
    await trigger.click()
    await expect(page.getByTestId("toggletip-content")).toBeFocused()

    await I.pressKey("Escape")
    await expect(page.getByTestId("toggletip-content")).toBeHidden()
    await expect(page.locator("body")).toBeFocused()
  })

  test("[keyboard] should open the Popover on press `Enter`", async () => {
    await I.focusTrigger()
    await I.seeTriggerIsFocused()
    await I.pressKey("Enter")
    await I.seeContent()
  })

  test("[keyboard] should close the Popover on press `Escape`", async ({ page }) => {
    await I.focusTrigger()
    await I.seeTriggerIsFocused()
    await I.pressKey("Enter")
    await I.seeContent()
    await expect(link(page)).toBeFocused()
    await I.pressKey("Escape")
    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })

  test("[keyboard / modal] on tab: should trap focus within popover content", async ({ page, controls }) => {
    await controls.bool("modal", true)

    await I.focusTrigger()
    await I.seeTriggerIsFocused()
    await I.pressKey("Enter")
    await expect(link(page)).toBeFocused()
    await I.pressKey("Tab", 3)
    await expect(link(page)).toBeFocused()
  })

  test("[keyboard / modal] should trap focus when content has a single effective tab stop", async ({ page }) => {
    await page.goto("/popover/single-tab-stop")

    const trigger = page.getByTestId("popover-trigger")
    const checkedRadio = page.getByTestId("radio-name-asc")

    await trigger.focus()
    await expect(trigger).toBeFocused()

    await page.keyboard.press("Enter")
    await expect(checkedRadio).toBeFocused()

    await page.keyboard.press("Tab")
    await expect(checkedRadio).toBeFocused()

    await page.keyboard.press("Shift+Tab")
    await expect(checkedRadio).toBeFocused()
  })

  test("[keyboard / non-modal] on tab outside: should scroll to the next tabbable element", async ({ page }) => {
    const buttonAfter = page.getByRole("button", { name: "Button :after" })
    await buttonAfter.evaluate((el) => (el.style.marginTop = "2000px"))
    await I.focusTrigger()
    await I.pressKey("Enter")
    await expect(link(page)).toBeFocused()
    await I.pressKey("Tab", 3)
    await expect(buttonAfter).toBeFocused()
    await expect(buttonAfter).toBeInViewport()
  })

  test("[keyboard / non-modal] on tab outside: should move focus to next tabbable element after button", async ({
    page,
  }) => {
    await I.focusTrigger()
    await I.seeTriggerIsFocused()
    await I.pressKey("Enter")
    await I.seeContent()
    await expect(link(page)).toBeFocused()
    await I.pressKey("Tab", 3)
    await expect(page.getByRole("button", { name: "Button :after" })).toBeFocused()
  })

  test("[keyboard / non-modal] on shift-tab outside: should move focus to trigger", async ({ page }) => {
    await I.focusTrigger()
    await I.seeTriggerIsFocused()
    await I.pressKey("Enter")
    await I.seeContent()
    await expect(link(page)).toBeFocused()
    await I.pressKey("Shift+Tab")
    await I.seeTriggerIsFocused()
    await I.seeContent()
  })

  test("[keyboard / non-modal] when trigger is last tabbable: tab out should close the popover", async ({ page }) => {
    await page.goto("/popover/trigger-last")

    const trigger = page.getByTestId("popover-trigger")
    const link = page.getByTestId("focusable-link")
    const close = page.getByTestId("popover-close-button")

    await trigger.focus()
    await page.keyboard.press("Enter")
    await expect(link).toBeFocused()

    await page.keyboard.press("Tab")
    await page.keyboard.press("Tab")
    await expect(close).toBeFocused()

    await page.keyboard.press("Tab")
    await expect(trigger).toHaveAttribute("data-state", "closed")
    await expect(trigger).not.toBeFocused()
    await expect(link).not.toBeFocused()
    await expect(close).not.toBeFocused()
  })

  test("[pointer] close the popover on click close button", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.clickCloseTrigger()
    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })

  test("[pointer] should to open/close a popover on trigger click", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.clickTrigger()
    await I.dontSeeContent()
  })

  test.skip("[pointer] when clicking outside, should re-focus the button", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.clickOutside()
    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })

  test("[pointer] when clicking outside on focusable element, should not re-focus the button", async ({ page }) => {
    await I.clickTrigger()
    await I.seeContent()
    await page.getByRole("button", { name: "Button :before" }).click()
    await expect(page.getByRole("button", { name: "Button :before" })).toBeFocused()
    await I.dontSeeContent()
  })
})

test.describe("popover / lazy mount", () => {
  test.beforeEach(async ({ page }) => {
    I = new PopoverModel({ page })
    await page.goto("/popover/lazy-mount")
  })

  test("should label the content by its title and description", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeContentIsLabelled()
  })

  test("should label the content after reopening", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.clickCloseTrigger()
    await I.dontSeeContent()
    await I.clickTrigger()
    await I.seeContent()
    await I.seeContentIsLabelled()
  })
})

test.describe("popover / focus recovery", () => {
  test.beforeEach(async ({ page }) => {
    I = new PopoverModel({ page })
    await page.goto("/popover/basic")
  })

  test("removing the focused element keeps focus in the popover", async ({ page }) => {
    await I.clickTrigger()
    await expect(link(page)).toBeFocused()
    await dropFocusedElement(page, "remove")
    await I.seeContent()
    await I.seeContentIsFocused()
  })

  test("hiding the focused element keeps focus in the popover", async ({ page }) => {
    await I.clickTrigger()
    await expect(link(page)).toBeFocused()
    await dropFocusedElement(page, "hide")
    await I.seeContent()
    await I.seeContentIsFocused()
  })
})
