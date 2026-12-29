import { TourModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const startButton = (page: Page) => page.getByRole("button", { name: "Start" })

let I: TourModel

test.describe("tour / action triggers", () => {
  test.beforeEach(async ({ page }) => {
    I = new TourModel({ page })
    await page.goto("/tour/basic")
    await page.route("https://api.github.com/**", (route) => route.fulfill({ json: { name: "Step 1. Welcome" } }))
  })

  const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true })

  async function nextStep(id: string) {
    await I.clickActionTrigger("Next", { exact: true })
    await I.seeStep(id)
  }

  async function goToFirstStep(page: Page) {
    await startButton(page).click()
    await I.seeStep("step-0")
  }

  async function goToSecondStep(page: Page) {
    await goToFirstStep(page)
    await nextStep("step-1")
  }

  async function goToLastStep(page: Page) {
    await goToSecondStep(page)
    await nextStep("step-2")
    await nextStep("step-2a")
    await nextStep("step-3")
    await nextStep("step-4")
    await nextStep("step-5")
  }

  test("next and skip are named by their label", async ({ page }) => {
    await goToFirstStep(page)
    await expect(button(page, "Next")).not.toHaveAttribute("aria-label")
    await expect(button(page, "Skip")).not.toHaveAttribute("aria-label")
  })

  test("prev is named by its label", async ({ page }) => {
    await goToSecondStep(page)
    await expect(button(page, "Previous")).not.toHaveAttribute("aria-label")
  })

  test("dismiss is named by its label", async ({ page }) => {
    await goToLastStep(page)
    await expect(button(page, "Finish")).not.toHaveAttribute("aria-label")
  })

  test("close trigger keeps its translated name", async ({ page }) => {
    await goToFirstStep(page)
    await expect(button(page, "close tour")).toBeVisible()
  })

  test("prev by label goes back", async ({ page }) => {
    await goToSecondStep(page)
    await I.clickActionTrigger("Previous", { exact: true })
    await I.seeStep("step-0")
  })

  test("skip by label ends the tour", async ({ page }) => {
    await goToFirstStep(page)
    await I.clickActionTrigger("Skip", { exact: true })
    await I.dontSeeContent()
  })

  test("dismiss by label ends the tour", async ({ page }) => {
    await goToLastStep(page)
    await I.clickActionTrigger("Finish", { exact: true })
    await I.dontSeeContent()
  })

  test("keyboard activates a trigger found by its label", async ({ page }) => {
    await goToFirstStep(page)
    await I.focusActionTrigger("Next", { exact: true })
    await I.pressKey("Enter")
    await I.seeStep("step-1")
  })
})
