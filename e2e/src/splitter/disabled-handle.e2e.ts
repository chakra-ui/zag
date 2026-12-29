import { SplitterModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const output = (page: Page, name: string) => page.getByRole("status", { name })

let I: SplitterModel

test.describe("splitter / disabled handle", () => {
  test.beforeEach(async ({ page, ui }) => {
    I = new SplitterModel({ page })
    await page.goto("/splitter/events")
    await ui.clickButton("Disable second handle")
  })

  test("is marked disabled and can't be focused", async () => {
    await I.seeResizeTriggerIsDisabled("b:c")
  })

  test("F6 skips it", async () => {
    await I.focusResizeTrigger("a:b")
    await I.pressKey("F6")
    await I.seeResizeTriggerIsFocused("a:b")
  })

  test("can't be dragged", async ({ page }) => {
    const sizes = await output(page, "Sizes").textContent()
    await I.dragResizeTrigger("b:c", { x: -100 })
    await expect(output(page, "Sizes")).toHaveText(sizes!)
  })
})
