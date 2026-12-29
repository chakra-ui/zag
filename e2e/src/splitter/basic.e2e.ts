import { SplitterModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const separator = (page: Page, id: string) => page.locator(`[role="separator"][data-id="${id}"]`)

async function dontSeeFocusRing(page: Page, id: string) {
  expect(await separator(page, id).evaluate((el) => el.matches(":focus-visible"))).toBe(false)
}

async function focusButtonBeforeSplitter(page: Page) {
  await page.locator("main").evaluate((main) => {
    const button = document.createElement("button")
    button.textContent = "Before splitter"
    main.prepend(button)
    button.focus()
  })
}

let I: SplitterModel

test.describe("splitter", () => {
  test.beforeEach(async ({ page }) => {
    I = new SplitterModel({ page })
    await page.goto("/splitter/basic")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("should move focus to the next handle with Tab", async () => {
    await I.focusResizeTrigger("a:b")
    await I.pressKey("Tab")
    await I.seeResizeTriggerIsFocused("b:c")
  })

  test("should grow the panel with ArrowRight", async () => {
    await I.focusResizeTrigger("b:c")
    await I.pressKey("ArrowRight", 3)
    await I.seeResizeTriggerValue({ id: "b:c", value: 36 })
  })

  test("should shrink the panel with ArrowLeft", async () => {
    await I.focusResizeTrigger("b:c")
    await I.pressKey("ArrowLeft", 3)
    await I.seeResizeTriggerValue({ id: "b:c", value: 30 })
  })

  test("should resize with the keyboard when focused after hover", async ({ page }) => {
    await focusButtonBeforeSplitter(page)
    await I.hoverResizeTrigger("a:b")
    await I.pressKey("Tab")
    await I.seeResizeTriggerIsFocused("a:b")

    const value = await I.grabResizeTriggerValue("a:b")
    await I.pressKey("ArrowRight")
    await I.seeResizeTriggerValue({ id: "a:b", value: value + 1 })
  })

  test("should keep pointer focus without showing the focus ring", async ({ page }) => {
    await I.dragResizeTrigger("a:b", { x: 20 })
    await I.seeResizeTriggerIsFocused("a:b")
    await dontSeeFocusRing(page, "a:b")

    const value = await I.grabResizeTriggerValue("a:b")
    await I.pressKey("ArrowRight")
    await I.seeResizeTriggerValue({ id: "a:b", value: value + 1 })
  })

  test("should expose the separator orientation, perpendicular to the panel layout", async ({ controls }) => {
    await I.seeResizeTriggerOrientation({ id: "a:b", orientation: "vertical" })
    await controls.select("orientation", "vertical")
    await I.seeResizeTriggerOrientation({ id: "a:b", orientation: "horizontal" })
  })

  test("should lay out vertically", async ({ controls }) => {
    await controls.select("orientation", "vertical")
    await I.seeOrientation("vertical")
  })
})
