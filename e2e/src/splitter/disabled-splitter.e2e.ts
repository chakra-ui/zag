import { SplitterModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const output = (page: Page, name: string) => page.getByRole("status", { name })

let I: SplitterModel

test.describe("splitter / disabled splitter", () => {
  test.beforeEach(async ({ page, ui }) => {
    I = new SplitterModel({ page })
    await page.goto("/splitter/events")
    await ui.clickButton("Disable splitter")
  })

  test("disables every handle", async ({ page }) => {
    await I.seeResizeTriggerIsDisabled("a:b")
    await I.seeResizeTriggerIsDisabled("b:c")
    await I.dragResizeTrigger("a:b", { x: 100 })
    await expect(output(page, "Sizes")).toHaveText("25/50/25")
  })

  test("the API still works", async ({ ui }) => {
    await ui.clickButton("Resize A to 200px")
    await I.seePanelWidth({ id: "a", width: 200, tolerance: 2 })
  })
})
