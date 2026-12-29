import { ListboxModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ListboxModel

test.describe("listbox / horizontal", () => {
  test.beforeEach(async ({ page }) => {
    I = new ListboxModel({ page })
    await page.goto("/listbox/horizontal")
  })

  test("exposes horizontal orientation and moves the highlight with left/right arrows", async () => {
    await I.seeListOrientation("horizontal")
    await I.focusList()
    await I.pressKey("ArrowRight")
    await I.seeItemIsHighlighted("Free parking")
    await I.pressKey("ArrowLeft")
    await I.seeItemIsHighlighted("Wi-Fi")
  })

  test("space toggles items without clearing others", async () => {
    await I.focusList()
    await I.pressKey("ArrowRight", 2)
    await I.pressKey(" ")
    await I.seeValue(["wifi", "pool", "breakfast"])
  })
})
