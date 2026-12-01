import { expect, test } from "./_test"
import { PopoverModel } from "./models/popover.model"

let I: PopoverModel

test.describe("popover", () => {
  test.beforeEach(async ({ page }) => {
    I = new PopoverModel(page)
    await I.goto()
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("should move focus inside the popover content to the first focusable element by default", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeLinkIsFocused()
  })

  test("[initialFocusEl=false] leaves focus on the trigger", async () => {
    await I.controls.bool("initialFocusEl", false)
    await I.clickTrigger()
    await I.seeContent()
    await I.seeTriggerIsFocused()
  })

  test("[initialFocusEl=false / modal] focuses the content, since the page behind it is inert", async () => {
    await I.controls.bool("modal", true)
    await I.controls.bool("initialFocusEl", false)
    await I.clickTrigger()
    await I.seeContent()
    await I.seeContentIsFocused()
  })

  test("[initialFocusEl=false] opening from a text selection leaves focus outside", async ({ page }) => {
    test.skip(!!process.env.FRAMEWORK && process.env.FRAMEWORK !== "react", "React example")
    await I.goto("/popover/selection")

    await page.getByText(/^Lorem ipsum dolor/).dblclick({ position: { x: 18, y: 14 } })

    await I.seeContent()
    await expect(page.getByRole("button", { name: "Save" })).not.toBeFocused()
    await expect.poll(() => page.evaluate(() => window.getSelection()?.toString())).toBe("Lorem")
  })

  test("[finalFocusEl=false] closing with Escape skips focus restoration", async ({ page }) => {
    test.skip(!!process.env.FRAMEWORK && process.env.FRAMEWORK !== "react", "React example")
    await I.goto("/popover/sibling-dialog")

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

  test("[keyboard] should close the Popover on press `Escape`", async () => {
    await I.focusTrigger()
    await I.seeTriggerIsFocused()
    await I.pressKey("Enter")
    await I.seeContent()
    await I.seeLinkIsFocused()
    await I.pressKey("Escape")
    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })

  test("[keyboard / modal] on tab: should trap focus within popover content", async () => {
    await I.controls.bool("modal", true)

    await I.focusTrigger()
    await I.seeTriggerIsFocused()
    await I.pressKey("Enter")
    await I.seeLinkIsFocused()
    await I.pressKey("Tab", 3)
    await I.seeLinkIsFocused()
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

  test("[keyboard / non-modal] on tab outside: should move focus to next tabbable element after button", async () => {
    await I.focusTrigger()
    await I.seeTriggerIsFocused()
    await I.pressKey("Enter")
    await I.seeContent()
    await I.seeLinkIsFocused()
    await I.pressKey("Tab", 3)
    await I.seeButtonAfterIsFocused()
  })

  test("[keyboard / non-modal] on shift-tab outside: should move focus to trigger", async () => {
    await I.focusTrigger()
    await I.seeTriggerIsFocused()
    await I.pressKey("Enter")
    await I.seeContent()
    await I.seeLinkIsFocused()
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
    await I.clickClose()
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

  test("[pointer] when clicking outside on focusable element, should not re-focus the button", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.clickButtonBefore()
    await I.seeButtonBeforeIsFocused()
    await I.dontSeeContent()
  })
})

test.describe("popover / lazy mount", () => {
  test.beforeEach(async ({ page }) => {
    I = new PopoverModel(page)
    await I.goto("/popover/lazy-mount")
  })

  test("should label the content by its title and description", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeContentIsLabelled()
  })

  test("should label the content after reopening", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.clickClose()
    await I.dontSeeContent()
    await I.clickTrigger()
    await I.seeContent()
    await I.seeContentIsLabelled()
  })
})
