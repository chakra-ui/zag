import { expect, test } from "../../_test"
import { VirtualizedListboxModel } from "../../models/virtualizer.model"

const isReact = !process.env.FRAMEWORK || process.env.FRAMEWORK === "react"

test.describe("virtualizer / retained items", () => {
  test.skip(!isReact, "React retention example")

  test("keeps the active listbox option mounted when scrolling away", async ({ page }) => {
    const I = new VirtualizedListboxModel(page)
    await page.goto("/listbox/virtualized")

    await I.focus()
    await I.pressKey("Home")
    await I.seeActiveItem(0)

    // Not wheel(): it moves the pointer over an item, which highlights it
    await I.scrollTo({ top: 1800 })
    await I.seeScrollTopGreaterThan(1000)

    await I.seeActiveItem(0)
    await I.seeActiveOptionMounted({ posinset: 1, setsize: 10000 })
    await I.seeFocused()
    await I.seeOptionsFewerThan(100)

    await I.pressKey("ArrowDown")

    await I.seeActiveItem(1)
    await I.seeScrollTopLessThan(100)
    await expect(I.option("Item 1")).toBeVisible()
  })
})
