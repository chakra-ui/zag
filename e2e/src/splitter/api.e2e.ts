import { SplitterModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const output = (page: Page, name: string) => page.getByRole("status", { name })

let I: SplitterModel

test.describe("splitter / api", () => {
  test.beforeEach(({ page }) => {
    I = new SplitterModel({ page })
  })

  test("resizePanel takes a size with a unit", async ({ page, ui }) => {
    await page.goto("/splitter/events")
    await ui.clickButton("Resize A to 200px")
    await I.seePanelWidth({ id: "a", width: 200, tolerance: 2 })
  })

  test("onResize doesn't fire on mount", async ({ page }) => {
    await page.goto("/splitter/events")
    await expect(output(page, "Resize count")).toHaveText("0")
  })
})
