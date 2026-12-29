import { SplitterModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const output = (page: Page, name: string) => page.getByRole("status", { name })

let I: SplitterModel

test.describe("splitter / disabled panel", () => {
  test.beforeEach(async ({ page, ui }) => {
    I = new SplitterModel({ page })
    await page.goto("/splitter/events")
    await ui.clickButton("Lock A")
  })

  test("disables the handles next to it", async () => {
    await I.seeResizeTriggerIsDisabled("a:b")
    await I.dontSeeResizeTriggerIsDisabled("b:c")
  })

  test("other handles can't push into it", async ({ page }) => {
    await I.dragResizeTrigger("b:c", { x: -800 })
    await expect(output(page, "Sizes")).toHaveText("25/20/55")
  })

  test("the API can't resize it", async ({ page, ui }) => {
    await ui.clickButton("Resize A to 200px")
    await ui.clickButton("Collapse A")
    await expect(output(page, "Sizes")).toHaveText("25/50/25")
  })
})
