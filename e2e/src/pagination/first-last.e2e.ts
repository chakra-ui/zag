import { PaginationModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: PaginationModel

test.describe("pagination / first and last", () => {
  test.beforeEach(async ({ page }) => {
    I = new PaginationModel({ page })
    await page.goto("/pagination/first-last")
  })

  test("Last goes to the last page and disables Next and Last", async () => {
    await I.clickTrigger("last")
    await I.seeItemIsCurrent(50)
    await I.seeTriggerIsDisabled("next")
    await I.seeTriggerIsDisabled("last")
  })

  test("First goes to the first page and disables Previous and First", async () => {
    await I.clickTrigger("first")
    await I.seeItemIsCurrent(1)
    await I.seeTriggerIsDisabled("previous")
    await I.seeTriggerIsDisabled("first")
    await I.dontSeeTriggerIsDisabled("next")
  })
})
