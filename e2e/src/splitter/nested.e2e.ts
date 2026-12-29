import { SplitterModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

test.describe("splitter / nested", () => {
  let outer: SplitterModel
  let inner: SplitterModel

  test.beforeEach(async ({ page }) => {
    outer = new SplitterModel({ locator: page.locator("[data-splitter-root]").first() })
    inner = new SplitterModel({ locator: page.locator("[data-splitter-root] [data-splitter-root]") })
    await page.goto("/splitter/nested")
  })

  test("should keep the inner layout when the outer splitter resizes", async () => {
    const initial = await inner.grabResizeTriggerValue("top:middle")
    await inner.dragResizeTrigger("top:middle", { y: 40, steps: 5 })
    const resized = await inner.grabResizeTriggerValue("top:middle")
    expect(resized).not.toBe(initial)

    await outer.dragResizeTrigger("left:center", { x: 40 })
    await inner.seeResizeTriggerValue({ id: "top:middle", value: resized })
  })
})
