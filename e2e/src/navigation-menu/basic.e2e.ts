import { NavigationMenuModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"
import { hideElement } from "../../_utils"

let I: NavigationMenuModel

test.describe("navigation-menu", () => {
  test.beforeEach(async ({ page }) => {
    I = new NavigationMenuModel({ page })
    await page.goto("/navigation-menu/basic")
  })

  test("should have no accessibility violation", async () => {
    await I.checkAccessibility()
  })

  test("should open on hover", async () => {
    await I.hoverTrigger("Products")
    await I.seeContent("Products")
  })

  test("should open on click", async () => {
    await I.clickTrigger("Products")
    await I.seeContent("Products")
  })

  test("trigger indicator follows its own trigger", async ({ page }) => {
    const products = page.getByRole("button", { name: "Products" }).locator("[data-navigation-menu-trigger-indicator]")
    const company = page.getByRole("button", { name: "Company" }).locator("[data-navigation-menu-trigger-indicator]")

    await expect(products).toHaveAttribute("data-state", "closed")
    await I.clickTrigger("Products")
    await expect(products).toHaveAttribute("data-state", "open")
    await expect(company).toHaveAttribute("data-state", "closed")
    await I.pressKey("Escape")
    await expect(products).toHaveAttribute("data-state", "closed")
  })

  test("should close when clicking outside", async () => {
    await I.clickTrigger("Products")
    await I.seeContent("Products")
    await I.clickOutside()
    await I.dontSeeContent("Products")
  })

  test("should close when pressing escape", async () => {
    await I.clickTrigger("Products")
    await I.seeContent("Products")
    await I.pressKey("Escape")
    await I.dontSeeContent("Products")
  })

  test("[disablePointerLeaveClose] stays open when the pointer leaves", async ({ page, controls, ui }) => {
    await controls.bool("disablePointerLeaveClose")
    await I.hoverTrigger("Products")
    await I.seeContent("Products")

    // leave the trigger
    await page.mouse.move(0, 0)
    await ui.wait(500)
    await I.seeContent("Products")

    // leave the content
    await page.getByRole("link", { name: "Analytics Platform" }).hover()
    await page.mouse.move(0, 0)
    await ui.wait(500)
    await I.seeContent("Products")
  })

  test("trigger switch, using hover", async () => {
    await I.hoverTrigger("Products")
    await I.seeContent("Products")
    await I.hoverTrigger("Company")
    await I.seeContent("Company")
    await I.dontSeeContent("Products")
  })

  test("trigger switch, using the keyboard", async () => {
    await I.focusTrigger("Products")
    await I.pressKey("Enter")
    await I.seeContent("Products")
    await I.pressKey("Enter")
    await I.dontSeeContent("Products")

    await I.pressKey("Tab")
    await I.pressKey("Enter")
    await I.seeContent("Company")
    await I.dontSeeContent("Products")
  })

  test("hover + focus should toggle content", async () => {
    await I.hoverTrigger("Products")
    await I.seeContent("Products")

    // a click on a menu the pointer opened keeps it open
    await I.clickTrigger("Products")
    await I.seeContent("Products")

    await I.clickTrigger("Products")
    await I.dontSeeContent("Products")

    // hover again (nothing should happen)
    await I.hoverTrigger("Products")
    await I.dontSeeContent("Products")
  })

  test("hover, click to close, hover out and back in", async ({ ui }) => {
    await I.hoverTrigger("Products")
    await I.seeContent("Products")

    // a click well after the hover opened it closes it
    await ui.wait(600)
    await I.clickTrigger("Products")
    await I.dontSeeContent("Products")

    // keep hovering (should not re-open)
    await I.hoverTrigger("Products")
    await I.dontSeeContent("Products")

    // hover out
    await I.hoverTrigger("Company")
    await I.dontSeeContent("Products")

    // hover back in (should open now)
    await I.hoverTrigger("Products")
    await I.seeContent("Products")
  })

  test("keyboard open, mouse hover, escape close, then continue", async () => {
    // open with keyboard
    await I.focusTrigger("Products")
    await I.pressKey("Enter")
    await I.seeContent("Products")

    // continue interaction with mouse by hovering
    await I.hoverTrigger("Company")
    await I.seeContent("Company")
    await I.dontSeeContent("Products")

    // close with escape key
    await I.pressKey("Escape")
    await I.dontSeeContent("Company")

    // continue interaction with mouse
    await I.hoverTrigger("Products")
    await I.seeContent("Products")

    // close with escape again
    await I.pressKey("Escape")
    await I.dontSeeContent("Products")

    // continue interaction with keyboard
    await I.focusTrigger("Company")
    await I.pressKey("Enter")
    await I.seeContent("Company")
  })

  test("focus link on tab", async () => {
    await I.focusTrigger("Products")
    await I.pressKey("Enter")
    await I.pressKey("Tab")
    await I.seeLinkIsFocused("Analytics Platform", { trigger: "Products" })
  })

  test("tab navigation", async () => {
    await I.focusTrigger("Products")
    await I.pressKey("Enter")
    await I.pressKey("Tab", 7)

    await I.seeTriggerIsFocused("Company")
    await I.pressKey("Enter")
    await I.seeContent("Company")
    await I.dontSeeContent("Products")

    await I.pressKey("Tab", 6)
    await I.seeLinkIsFocused("Pricing")

    // focus outside
    await I.pressKey("Tab")
    await I.dontSeeContent("Company")
    await I.dontSeeContent("Products")
  })

  test("focus returns to the trigger after clicking a link", async () => {
    await I.focusTrigger("Products")
    await I.pressKey("Enter")
    await I.seeContent("Products")
    await I.pressKey("Tab")
    await I.seeLinkIsFocused("Analytics Platform", { trigger: "Products" })

    await I.pressKey("Enter")
    await I.dontSeeContent("Products")
    await I.seeTriggerIsFocused("Products")
  })

  test("focus restoration after escape", async () => {
    // open with keyboard and tab into content
    await I.focusTrigger("Products")
    await I.pressKey("Enter")
    await I.seeContent("Products")
    await I.pressKey("Tab")
    await I.seeLinkIsFocused("Analytics Platform", { trigger: "Products" })

    // close with escape - focus should return to trigger
    await I.pressKey("Escape")
    await I.dontSeeContent("Products")
    await I.seeTriggerIsFocused("Products")
  })

  test("shift+tab navigation (backwards)", async () => {
    // navigate forward to pricing link
    await I.focusTrigger("Products")
    await I.pressKey("Enter")
    await I.pressKey("Tab", 7)
    await I.seeTriggerIsFocused("Company")

    // navigate backwards with Shift+Tab
    await I.pressKey("Shift+Tab", 6)
    await I.seeLinkIsFocused("Analytics Platform", { trigger: "Products" })

    // continue backwards
    await I.pressKey("Shift+Tab")
    await I.seeTriggerIsFocused("Products")
  })

  test("arrow keys skip a trigger the page hides", async ({ page }) => {
    await hideElement(page.getByRole("button", { name: "Company" }))
    await I.focusTrigger("Products")
    await I.pressKey("ArrowRight")
    await I.seeTriggerIsFocused("Developers")
  })

  test("arrow keys skip a link the page hides in the content", async ({ page }) => {
    await I.focusTrigger("Products")
    await I.pressKey("Enter")
    await I.pressKey("Tab")
    await I.seeLinkIsFocused("Analytics Platform", { trigger: "Products" })

    await hideElement(page.getByRole("link", { name: "Customer Engagement" }))
    await I.pressKey("ArrowDown")
    await I.seeLinkIsFocused("Marketing Automation", { trigger: "Products" })
  })

  test("arrow key navigation between triggers", async () => {
    await I.focusTrigger("Products")
    await I.seeTriggerIsFocused("Products")

    // arrow right to next trigger
    await I.pressKey("ArrowRight")
    await I.seeTriggerIsFocused("Company")

    // arrow right to next trigger
    await I.pressKey("ArrowRight", 2)
    await I.seeLinkIsFocused("Pricing")

    // arrow left to previous trigger
    await I.pressKey("ArrowLeft")
    await I.seeTriggerIsFocused("Developers")

    // arrow left to previous trigger
    await I.pressKey("ArrowLeft")
    await I.seeTriggerIsFocused("Company")
  })

  test("Home and End key navigation on triggers", async () => {
    // start at company trigger (middle)
    await I.focusTrigger("Company")
    await I.seeTriggerIsFocused("Company")

    // press Home to jump to first trigger
    await I.pressKey("Home")
    await I.seeTriggerIsFocused("Products")

    // press End to jump to last element
    await I.pressKey("End")
    await I.seeLinkIsFocused("Pricing")

    // press Home again to return to first
    await I.pressKey("Home")
    await I.seeTriggerIsFocused("Products")
  })

  test("arrow down navigation within content", async () => {
    // open content and tab to first link
    await I.focusTrigger("Products")
    await I.pressKey("Enter")
    await I.pressKey("Tab")
    await I.seeLinkIsFocused("Analytics Platform", { trigger: "Products" })

    // navigate down to next link
    await I.pressKey("ArrowDown")
    await I.seeLinkIsFocused("Customer Engagement", { trigger: "Products" })

    // navigate down to next link
    await I.pressKey("ArrowDown")
    await I.seeLinkIsFocused("Marketing Automation", { trigger: "Products" })
  })

  test("arrow up navigation within content", async () => {
    // open content and tab to first link, then move down
    await I.focusTrigger("Products")
    await I.pressKey("Enter")
    await I.pressKey("Tab")
    await I.pressKey("ArrowDown", 2)
    await I.seeLinkIsFocused("Marketing Automation", { trigger: "Products" })

    // navigate up to previous link
    await I.pressKey("ArrowUp")
    await I.seeLinkIsFocused("Customer Engagement", { trigger: "Products" })

    // navigate up to previous link
    await I.pressKey("ArrowUp")
    await I.seeLinkIsFocused("Analytics Platform", { trigger: "Products" })
  })

  test("Home and End key navigation in content", async () => {
    // open content and tab to first link, then move to middle
    await I.focusTrigger("Products")
    await I.pressKey("Enter")
    await I.pressKey("Tab")
    await I.pressKey("ArrowDown", 2)
    await I.seeLinkIsFocused("Marketing Automation", { trigger: "Products" })

    // press Home to jump to first link
    await I.pressKey("Home")
    await I.seeLinkIsFocused("Analytics Platform", { trigger: "Products" })

    // press End to jump to last link
    await I.pressKey("End")
    await I.seeLinkIsFocused("API Documentation", { trigger: "Products" })

    // press Home again to return to first
    await I.pressKey("Home")
    await I.seeLinkIsFocused("Analytics Platform", { trigger: "Products" })
  })

  test("arrow navigation does not loop in content", async () => {
    // open content and tab to first link
    await I.focusTrigger("Products")
    await I.pressKey("Enter")
    await I.pressKey("Tab")
    await I.seeLinkIsFocused("Analytics Platform", { trigger: "Products" })

    // try to navigate up from first link - should stay on first
    await I.pressKey("ArrowUp")
    await I.seeLinkIsFocused("Analytics Platform", { trigger: "Products" })

    // navigate to last link
    await I.pressKey("ArrowDown", 5)
    await I.seeLinkIsFocused("API Documentation", { trigger: "Products" })

    // try to navigate down from last link - should stay on last
    await I.pressKey("ArrowDown")
    await I.seeLinkIsFocused("API Documentation", { trigger: "Products" })
  })

  test("opening with enter vs space key", async () => {
    // open with Enter
    await I.focusTrigger("Products")
    await I.pressKey("Enter")
    await I.seeContent("Products")
    await I.pressKey("Escape")

    // open with Space
    await I.focusTrigger("Products")
    await I.pressKey(" ")
    await I.seeContent("Products")
  })

  test("switching menus is instant when one is open", async ({ ui }) => {
    // open first menu with hover
    await I.hoverTrigger("Products")
    await ui.wait(250)
    await I.seeContent("Products")

    // hover to second trigger - should switch instantly (no delay)
    await I.hoverTrigger("Company")

    // should immediately see new content (no need to wait for open delay)
    await I.seeContent("Company")
    await I.dontSeeContent("Products")
  })

  test("focus moves from content to trigger does not close", async () => {
    // open content and tab to link
    await I.focusTrigger("Products")
    await I.pressKey("Enter")
    await I.pressKey("Tab")
    await I.seeLinkIsFocused("Analytics Platform", { trigger: "Products" })

    // shift+tab back to trigger
    await I.pressKey("Shift+Tab")
    await I.seeTriggerIsFocused("Products")

    // content should still be visible
    await I.seeContent("Products")
  })

  test("focus moves from trigger to content does not close", async () => {
    // open content with keyboard
    await I.focusTrigger("Products")
    await I.pressKey("Enter")
    await I.seeContent("Products")

    // tab to content
    await I.pressKey("Tab")
    await I.seeLinkIsFocused("Analytics Platform", { trigger: "Products" })

    // content should still be visible
    await I.seeContent("Products")
  })

  test("escape from different positions in content restores focus", async () => {
    // open and navigate to third link
    await I.focusTrigger("Products")
    await I.pressKey("Enter")
    await I.pressKey("Tab")
    await I.pressKey("ArrowDown", 2)
    await I.seeLinkIsFocused("Marketing Automation", { trigger: "Products" })

    // escape should close and focus trigger
    await I.pressKey("Escape")
    await I.dontSeeContent("Products")
    await I.seeTriggerIsFocused("Products")
  })

  test("opening multiple menus maintains proper tab order", async () => {
    // open and close products
    await I.focusTrigger("Products")
    await I.pressKey("Enter")
    await I.seeContent("Products")
    await I.pressKey("Escape")

    // open company
    await I.focusTrigger("Company")
    await I.pressKey("Enter")
    await I.seeContent("Company")

    // tab through content
    await I.pressKey("Tab")
    await I.seeLinkIsFocused("About Us", { trigger: "Company" })

    await I.pressKey("Tab")
    await I.seeLinkIsFocused("Leadership Team", { trigger: "Company" })
  })

  test("hover open and keyboard close restores proper state", async ({ ui }) => {
    // open with hover
    await I.hoverTrigger("Products")
    await ui.wait(250)
    await I.seeContent("Products")

    // tab into content
    await I.focusTrigger("Products")
    await I.pressKey("Tab")
    await I.seeLinkIsFocused("Analytics Platform", { trigger: "Products" })

    // close with escape
    await I.pressKey("Escape")
    await I.dontSeeContent("Products")
    await I.seeTriggerIsFocused("Products")

    // should be able to open again
    await I.pressKey("Enter")
    await I.seeContent("Products")
  })

  test("hover to open, click same trigger twice rapidly", async ({ ui }) => {
    await I.hoverTrigger("Products")
    await ui.wait(250)
    await I.seeContent("Products")

    // a click right after the hover opened it keeps it open
    await I.clickTrigger("Products")
    await I.seeContent("Products")

    // the second closes it
    await I.clickTrigger("Products")
    await I.dontSeeContent("Products")
  })

  test("escape during close delay cancels the close", async ({ ui }) => {
    // open with click
    await I.clickTrigger("Products")
    await I.seeContent("Products")

    // hover away to start close delay
    await I.clickOutside()

    // press escape before close delay completes
    await ui.wait(100)
    await I.pressKey("Escape")

    // should close immediately
    await I.dontSeeContent("Products")
  })

  test("multiple menus rapid switching", async ({ ui }) => {
    // open first
    await I.hoverTrigger("Products")
    await ui.wait(250)
    await I.seeContent("Products")

    // quickly switch multiple times
    await I.hoverTrigger("Company")
    await I.seeContent("Company")

    await I.hoverTrigger("Developers")
    await I.seeContent("Developers")

    await I.hoverTrigger("Products")
    await I.seeContent("Products")

    // verify final state is correct
    await I.seeContent("Products")
    await I.dontSeeContent("Company")
    await I.dontSeeContent("Developers")
  })
})

test.describe("navigation-menu [frames]", () => {
  test.beforeEach(async ({ page }) => {
    I = new NavigationMenuModel({ page })
    await page.clock.install()
    await page.goto("/navigation-menu/basic")
  })

  test("tabbing out and back within one frame keeps the content tabbable", async ({ page }) => {
    await I.focusTrigger("Developers")
    await I.pressKey("Enter")
    await I.pressKey("Tab", 3)
    await I.seeLinkIsFocused("Corporate Responsibility", { trigger: "Developers" })

    await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 60_000)
    await I.pressKey("Tab")
    await I.pressKey("Shift+Tab")
    await page.clock.resume()

    await I.seeLinkIsFocused("Corporate Responsibility", { trigger: "Developers" })
    await I.seeContentLinksAreTabbable("Developers")

    await I.pressKey("Shift+Tab")
    await I.seeLinkIsFocused("Partners", { trigger: "Developers" })
  })
})

test.describe("navigation-menu / activation direction", () => {
  test.beforeEach(async ({ page }) => {
    I = new NavigationMenuModel({ page })
    await page.goto("/navigation-menu/viewport")
  })

  test("has no direction when opened from closed", async () => {
    await I.hoverTrigger("Products")
    await I.seeContent("Products")
    await I.dontSeeActivationDirection()
  })

  // Switched by hover: clicking an open item closes it
  test("exposes where the new item sits relative to the previous one", async () => {
    await I.hoverTrigger("Products")
    await I.seeContent("Products")

    await I.hoverTrigger("Company")
    await I.seeActivationDirection("right")
    await I.seeActivationDirection("right", { trigger: "Company" })

    await I.hoverTrigger("Products")
    await I.seeActivationDirection("left")
  })
})
