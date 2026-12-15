import { expect, test, type Page } from "../_test"

const control = (page: Page) => page.getByRole("application", { name: "signature pad" })
const clearTrigger = (page: Page) => page.getByRole("button", { name: "clear signature" })
const hiddenInput = (page: Page) => page.locator("[data-signature-pad-hidden-input]")
const isValid = (page: Page) => hiddenInput(page).evaluate((el: HTMLInputElement) => el.checkValidity())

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

test.describe("signature pad / required", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/signature-pad/basic")
  })

  test("an empty pad fails validation", async ({ page, controls }) => {
    await controls.bool("required")

    await expect.poll(() => isValid(page)).toBe(false)
  })

  test("drawing makes it valid, clearing makes it invalid again", async ({ page, controls }) => {
    await controls.bool("required")

    await drawStroke(page)
    await expect.poll(() => isValid(page)).toBe(true)

    await clearTrigger(page).click()
    await expect.poll(() => isValid(page)).toBe(false)
  })
})

test.describe("signature pad / focus ring", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/signature-pad/basic")
  })

  test("clicking the label focuses the control without a focus ring", async ({ page }) => {
    await page.locator("[data-signature-pad-label]").click()
    await expect(control(page)).toBeFocused()
    await expect(page.locator("[data-signature-pad-control]:focus-visible")).toHaveCount(0)
  })
})
