import { ListboxModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ListboxModel

test.describe("listbox / focus ring", () => {
  test.beforeEach(async ({ page }) => {
    I = new ListboxModel({ page })
    await page.goto("/listbox/basic")
  })

  test("clicking an item focuses the list without a focus ring", async () => {
    await I.clickItem("Afghanistan (AF)")
    await I.dontSeeListFocusRing()
  })
})
