import { TabsModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { hideElement } from "../../_utils"

const panel = (page: Page, name: string) => page.getByRole("tabpanel", { name, includeHidden: true })
const disableSelectedCheckbox = (page: Page) => page.getByLabel("Disable the selected tab")

/** Keyboard selection lands a frame after the key press */
const waitForKeyboardSelection = (page: Page) =>
  page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))

let I: TabsModel

test.describe("tabs", () => {
  test.beforeEach(async ({ page }) => {
    I = new TabsModel({ page })
    await page.goto("/tabs/basic")
  })

  test("should have no accessibility violation", async () => {
    await I.checkAccessibility()
  })

  test("on home key, select first tab", async () => {
    await I.clickTrigger("Agnes Obel")
    await I.pressKey("Home")

    await I.seeTriggerIsFocused("Nils Frahm")
    await I.seeContent("Nils Frahm")
  })

  test("on end key, select last tab", async () => {
    await I.clickTrigger("Agnes Obel")
    await I.pressKey("End")

    await I.seeTriggerIsFocused("Joke")
    await I.seeContent("Joke")
  })

  test("click tab, select tab", async () => {
    await I.clickTrigger("Agnes Obel")
    await I.seeContent("Agnes Obel")
  })

  test("should deselect", async ({ controls }) => {
    await controls.bool("deselectable", true)

    await I.clickTrigger("Agnes Obel")
    await I.seeContent("Agnes Obel")

    await I.clickTrigger("Agnes Obel")
    await I.dontSeeContent("Agnes Obel")

    await I.clickTrigger("Agnes Obel")
    await I.seeContent("Agnes Obel")
  })

  test("[deselectable] the tablist stays reachable after the selection is cleared", async ({ controls }) => {
    await controls.bool("deselectable", true)

    await I.clickTrigger("Nils Frahm")
    await I.dontSeeContent("Nils Frahm")
    await I.seeTriggerIsTabbable("Nils Frahm")
  })

  test("[deselectable] Home on the selected first tab keeps it selected", async ({ page, controls }) => {
    await controls.bool("deselectable", true)

    await I.focusTrigger("Nils Frahm")
    await I.pressKey("Home")
    await waitForKeyboardSelection(page)
    await I.seeContent("Nils Frahm")
  })

  test("[deselectable] End on the selected last tab keeps it selected", async ({ page, controls }) => {
    await controls.bool("deselectable", true)

    await I.clickTrigger("Joke")
    await I.pressKey("End")
    await waitForKeyboardSelection(page)
    await I.seeContent("Joke")
  })

  test("automatic: should select the correct tab on click", async () => {
    await I.clickTrigger("Nils Frahm")
    await I.seeContent("Nils Frahm")

    await I.clickTrigger("Agnes Obel")
    await I.seeContent("Agnes Obel")

    await I.clickTrigger("Joke")
    await I.seeContent("Joke")
  })

  test("automatic: on arrow right, select + focus next tab", async () => {
    await I.clickTrigger("Nils Frahm")
    await I.pressKey("ArrowRight")

    await I.seeTriggerIsFocused("Agnes Obel")
    await I.seeContent("Agnes Obel")
  })

  test("on arrow right, skip a tab the page hides", async ({ page }) => {
    await I.clickTrigger("Nils Frahm")
    await hideElement(page.getByRole("tab", { name: "Agnes Obel" }))
    await I.pressKey("ArrowRight")

    await I.seeTriggerIsFocused("Joke")
    await I.seeContent("Joke")
  })

  // @flaky
  test.skip("automatic: on arrow right, loop focus + selection", async () => {
    await I.clickTrigger("Nils Frahm")
    await I.pressKey("ArrowRight", 3)

    await I.seeTriggerIsFocused("Nils Frahm")
    await I.seeContent("Nils Frahm")
  })

  test("automatic: on arrow left, select + focus the previous tab", async () => {
    await I.clickTrigger("Joke")
    await I.pressKey("ArrowLeft")

    await I.seeTriggerIsFocused("Agnes Obel")
    await I.seeContent("Agnes Obel")
  })

  test("manual: on arrow right, focus but not select tab", async ({ controls }) => {
    await controls.select("activationMode", "manual")

    await I.clickTrigger("Nils Frahm")
    await I.pressKey("ArrowRight")

    await I.seeTriggerIsFocused("Agnes Obel")
    await I.dontSeeContent("Agnes Obel")
  })

  test("manual: on home key, focus but not select tab", async ({ controls }) => {
    await controls.select("activationMode", "manual")

    await I.clickTrigger("Agnes Obel")
    await I.pressKey("Home")

    await I.seeTriggerIsFocused("Nils Frahm")
    await I.dontSeeContent("Nils Frahm")
  })

  test("manual: on navigate, select on enter", async ({ controls }) => {
    await controls.select("activationMode", "manual")

    await I.clickTrigger("Nils Frahm")
    await I.seeContent("Nils Frahm")
    await I.pressKey("ArrowRight")

    await I.seeTriggerIsFocused("Agnes Obel")
    await I.pressKey("Enter")
    await I.seeContent("Agnes Obel")
  })

  test("should ignore arrow keys pressed with a modifier", async () => {
    await I.focusTrigger("Nils Frahm")
    await I.pressKey("Alt+ArrowRight")
    await I.pressKey("Control+ArrowRight")
    await I.pressKey("Meta+ArrowRight")
    await I.pressKey("Shift+ArrowRight")
    await I.seeTriggerIsFocused("Nils Frahm")
    await I.seeContent("Nils Frahm")
  })

  test("should expose the direction of the selected tab", async () => {
    await I.seeActivationDirection("none")

    await I.clickTrigger("Joke")
    await I.seeActivationDirection("right")

    await I.clickTrigger("Nils Frahm")
    await I.seeActivationDirection("left")
  })

  test("vertical: should expose an up or down direction", async ({ controls }) => {
    await controls.select("orientation", "vertical")

    await I.clickTrigger("Joke")
    await I.seeActivationDirection("down")

    await I.clickTrigger("Nils Frahm")
    await I.seeActivationDirection("up")
  })

  test("rtl: the direction follows the visual order", async ({ controls }) => {
    await controls.select("dir", "rtl")

    await I.focusTrigger("Nils Frahm")
    await I.pressKey("ArrowLeft")
    await I.seeTriggerIsFocused("Agnes Obel")
    await I.seeActivationDirection("left")
  })

  test("loopFocus=false", async ({ controls }) => {
    await controls.bool("loopFocus", false)

    await I.clickTrigger("Joke")
    await I.pressKey("ArrowRight")

    await I.seeTriggerIsFocused("Joke")
  })

  test("indicator position updates when inactive tab changes size", async ({ page }) => {
    await I.clickTrigger("Agnes Obel")
    await I.seeContent("Agnes Obel")
    await I.seeIndicatorOnSelectedTrigger()

    await page.getByRole("tab", { name: "Nils Frahm" }).evaluate((el) => {
      el.textContent = "Nils Frahm - Very Long Text That Changes Size"
    })

    await I.seeIndicatorOnSelectedTrigger()
  })

  test("indicator is pending in a hidden tab list on a scrolled page", async ({ page }) => {
    await I.seeIndicatorOnSelectedTrigger()
    await page.evaluate(() => {
      document.body.style.minHeight = "300vh"
      window.scrollTo(0, 500)
    })

    await page.locator("main.tabs").evaluate((el) => {
      el.style.display = "none"
    })

    await I.seeIndicatorIsPending()
  })
})

test.describe("tabs [focus frame]", () => {
  test.beforeEach(async ({ page }) => {
    I = new TabsModel({ page })
    await page.clock.install()
    await page.goto("/tabs/basic")
    const now = await page.evaluate(() => Date.now())
    await page.clock.pauseAt(now + 60_000)
  })

  test("Tab right after an arrow key should keep focus out of the tab list", async ({ page }) => {
    await I.focusTrigger("Nils Frahm")
    await I.seeTriggerIsFocused("Nils Frahm")

    await I.pressKey("ArrowRight")
    await I.pressKey("Tab")
    await page.clock.runFor(32)

    await I.dontSeeFocusInList()
  })
})

test.describe("tabs / disabled", () => {
  test.beforeEach(async ({ page }) => {
    I = new TabsModel({ page })
    await page.goto("/tabs/disabled")
  })

  test("a tab added and selected at once gets a direction", async ({ ui }) => {
    await ui.clickButton("Add a tab")
    await I.seeTriggerIsSelected("Tab 1")
    await I.seeActivationDirection("right")
  })

  test("disabling the selected tab moves the tab stop to the first enabled tab", async ({ page }) => {
    await I.seeTriggerIsTabbable("Nils Frahm")

    await disableSelectedCheckbox(page).check()
    await I.seeTriggerIsTabbable("Agnes Obel")
  })
})

test.describe("tabs / animated-panels", () => {
  test.beforeEach(async ({ page }) => {
    I = new TabsModel({ page })
    await page.goto("/tabs/animated-panels")
  })

  test("should not animate the selected panel on first render", async ({ page, ui }) => {
    await I.seeContent("Overview")
    await ui.dontSeeDataAttr(panel(page, "Overview"), "state")
  })

  test("should keep the previous panel visible until its exit animation ends", async ({ page, ui }) => {
    // Held open, so the checks don't race the animation
    await page.addStyleTag({
      content: `[data-tabs-content][data-state="closed"] { animation-duration: 60s !important; }`,
    })
    await I.clickTrigger("Projects")
    await ui.seeDataAttr(panel(page, "Overview"), "state", "closed")
    await I.seeContent("Overview")
    await ui.seeDataAttr(panel(page, "Projects"), "state", "open")

    await panel(page, "Overview").evaluate((el) => el.getAnimations().forEach((animation) => animation.finish()))
    await I.dontSeeContent("Overview")
    await I.seeContent("Projects")
  })

  test("should slide in the direction of the selected tab", async () => {
    await I.clickTrigger("Account")
    await I.seeActivationDirection("right")

    await I.clickTrigger("Overview")
    await I.seeActivationDirection("left")
  })
})

test.describe("tabs / reorder", () => {
  test.beforeEach(async ({ page }) => {
    I = new TabsModel({ page })
    await page.goto("/tabs/reorder")
  })

  test("should reorder a tab by dragging", async () => {
    await I.dragTriggerTo("Nils Frahm", "Joke")
    await I.seeTriggers(["Agnes Obel", "Joke", "Nils Frahm"])
    await I.seeTriggerIsSelected("Nils Frahm")
    await I.seeIndicatorOnSelectedTrigger()
  })

  test("should still select a tab on click", async () => {
    await I.clickTrigger("Agnes Obel")
    await I.seeTriggerIsSelected("Agnes Obel")
    await I.seeTriggers(["Nils Frahm", "Agnes Obel", "Joke"])
  })

  test("should move the focused tab with alt + arrow keys", async ({ ui }) => {
    await I.focusTrigger("Nils Frahm", { exact: true })
    await I.pressKey("Alt+ArrowRight")
    await I.seeTriggers(["Agnes Obel", "Nils Frahm", "Joke"])
    await expect(ui.liveRegion("assertive")).toHaveText("Dropped Nils Frahm after Agnes Obel.")
    await I.seeIndicatorOnSelectedTrigger()

    await I.pressKey("Alt+ArrowLeft")
    await I.seeTriggers(["Nils Frahm", "Agnes Obel", "Joke"])
  })

  test("should not start a keyboard drag on space", async ({ page }) => {
    await I.focusTrigger("Nils Frahm", { exact: true })
    await I.pressKey("Space")
    await I.pressKey("ArrowRight")
    await I.seeTriggers(["Nils Frahm", "Agnes Obel", "Joke"])
    await waitForKeyboardSelection(page)
    await I.seeTriggerIsSelected("Agnes Obel")
  })
})
