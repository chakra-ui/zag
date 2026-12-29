import { TourModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { rect } from "../../_utils"

const startButton = (page: Page) => page.getByRole("button", { name: "Start" })

const target = (page: Page) => page.locator("[data-tour-highlighted]")

const spotlight = (page: Page) => page.locator("[data-tour-spotlight]")

// toBeInViewport() is flaky: tests don't wait for the tour's auto-scroll to settle
const seeSpotlight = (page: Page) => expect(spotlight(page)).toBeVisible()

const seeHighlighted = (page: Page, heading: string) =>
  expect(page.getByRole("heading", { name: heading })).toHaveAttribute("data-tour-highlighted", "")

let I: TourModel

test.describe("tour / replaced target", () => {
  test.beforeEach(async ({ page }) => {
    I = new TourModel({ page })
    await page.goto("/tour/replaced-target")
  })

  test("should follow a target that is replaced while its step is open", async ({ page }) => {
    await startButton(page).click()
    await seeSpotlight(page)

    const originalRect = await rect(target(page))

    // dispatched rather than clicked: the tour dims the page, so the backdrop is what a real click
    // would land on. In an app the swap is not a click at all — a sticky header does it on scroll.
    await page.getByRole("button", { name: "Replace target" }).dispatchEvent("click")

    // the highlight moves to the element now carrying the target, and nothing is left on the old one
    await expect(page.locator("[data-tour-highlighted]")).toHaveCount(1)
    await expect(page.getByRole("heading", { name: "Replacement target" })).toHaveAttribute("data-tour-highlighted", "")

    // and the spotlight follows it rather than staying on a node that has left the document.
    // Polled, because the position is recomputed asynchronously, on the next update.
    await expect
      .poll(async () => {
        const targetRect = await rect(target(page))
        const spotlightRect = await rect(spotlight(page))
        return (
          targetRect.y !== originalRect.y &&
          spotlightRect.width > targetRect.width &&
          spotlightRect.height > targetRect.height
        )
      })
      .toBe(true)
  })

  test("keeps the highlight when the next step has the same target", async ({ page }) => {
    await startButton(page).click()
    await I.seeStep("step-1")
    await I.clickActionTrigger("Next", { exact: true })
    await I.seeStep("step-2")
    await seeHighlighted(page, "Original target")
  })
})
