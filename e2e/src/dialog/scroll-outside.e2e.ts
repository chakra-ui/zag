import { DialogModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: DialogModel

test.describe("dialog / scroll outside", () => {
  test.beforeEach(async ({ page }) => {
    I = new DialogModel({ page })
    await page.goto("/dialog/scroll-outside")
    await I.clickTrigger()
    await I.seeContent()
  })

  test("the wheel beside the content scrolls it", async ({ page }) => {
    const title = page.getByRole("heading", { name: "Dialog Title" })
    await expect(title).toBeInViewport()

    await I.movePointerOutside()
    await page.mouse.wheel(0, 600)

    await expect(title).not.toBeInViewport()
    await I.seeContent()
  })

  test("a press beside the content closes it", async () => {
    await I.clickOutside()
    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })
})
