import { SplitterModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const output = (page: Page, name: string) => page.getByRole("status", { name })

let I: SplitterModel

test.describe("splitter / events", () => {
  test.beforeEach(async ({ page }) => {
    I = new SplitterModel({ page })
    await page.goto("/splitter/events")
  })

  test("reports each keyboard step and one resize end per drag", async ({ page }) => {
    await I.focusResizeTrigger("a:b")
    await I.pressKey("ArrowRight", 3)
    await expect(output(page, "Resize count")).toHaveText("3")

    await I.dragResizeTrigger("a:b", { x: 60 })
    // three keyboard steps, then one drag
    await expect(output(page, "Resize end reports")).toHaveText(/^(\d+\/\d+\/\d+,){3}\d+\/\d+\/\d+$/)
  })

  test("reports collapse and expand", async ({ page, ui }) => {
    await ui.clickButton("Collapse A")
    await expect(output(page, "Collapse reports")).toHaveText("collapse:a")
    await ui.clickButton("Expand A")
    await expect(output(page, "Collapse reports")).toHaveText("collapse:a,expand:a")
  })
})
