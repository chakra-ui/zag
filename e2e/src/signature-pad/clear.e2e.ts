import { expect, test, type Page } from "../../_test"

const control = (page: Page) => page.getByRole("application", { name: "signature pad" })

const clearTrigger = (page: Page) => page.getByRole("button", { name: "clear signature" })

async function drawStroke(page: Page) {
  const box = await control(page).boundingBox()
  if (!box) throw new Error("Could not determine the control's bounding box.")
  await page.mouse.move(box.x + 40, box.y + 40)
  await page.mouse.down()
  await page.mouse.move(box.x + 120, box.y + 80, { steps: 10 })
  await page.mouse.up()
}

test.describe("signature pad / clear", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/signature-pad/basic")
  })

  test("moves focus to the control once the clear trigger hides", async ({ page }) => {
    await drawStroke(page)
    await clearTrigger(page).click()

    await expect(clearTrigger(page)).toBeHidden()
    await expect(control(page)).toBeFocused()
  })
})
