import { DrawerModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: DrawerModel

test.describe("drawer / range input", () => {
  test.beforeEach(async ({ page }) => {
    I = new DrawerModel({ page })
    await page.goto("/drawer/range-input")
  })

  test("dragging a range input changes its value and leaves the drawer in place", async ({ page }) => {
    await I.clickTrigger()
    await I.seeContent()
    const dialog = page.getByRole("dialog")
    await I.waitForContentAnimations()
    const resting = await dialog.boundingBox()

    const volume = page.getByRole("slider")
    const box = (await volume.boundingBox())!
    await volume.hover()
    await page.mouse.down()
    await page.mouse.move(box.x + box.width * 0.9, box.y + 300, { steps: 10 })

    expect(Number(await volume.inputValue())).toBeGreaterThan(80)
    expect(await dialog.boundingBox()).toEqual(resting)

    await page.mouse.up()
    await I.seeContent()
  })
})
