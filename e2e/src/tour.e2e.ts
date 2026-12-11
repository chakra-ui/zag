import { TourModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../_test"
import { approximatelyEqual, rect, textSelection } from "../_utils"

const startButton = (page: Page) => page.getByRole("button", { name: "Start" })
const target = (page: Page) => page.locator("[data-tour-highlighted]")
const spotlight = (page: Page) => page.locator("[data-tour-spotlight]")

/** The first step fetches from GitHub; mock it so the tour doesn't wait on the network */
const mockStepRequest = (page: Page) =>
  page.route("https://api.github.com/**", (route) => route.fulfill({ json: { name: "Step 1" } }))

async function seeContentIsCentered(page: Page) {
  const contentRect = await rect(page.locator("[data-tour-content]"))
  const viewport = page.viewportSize()
  expect(
    !!viewport &&
      approximatelyEqual(contentRect.midX, viewport.width / 2) &&
      approximatelyEqual(contentRect.midY, viewport.height / 2),
  ).toBeTruthy()
}

// toBeInViewport() is flaky: tests don't wait for the tour's auto-scroll to settle
const seeSpotlight = (page: Page) => expect(spotlight(page)).toBeVisible()

const seeTarget = (page: Page, text: string) => expect(page.getByRole("heading", { name: text })).toBeVisible()

const seeIframeTarget = (page: Page, text: string) =>
  expect(page.frameLocator("iframe").getByRole("heading", { name: text })).toBeVisible()

async function seeSpotlightAroundTarget(page: Page) {
  const targetRect = await rect(target(page))
  const spotlightRect = await rect(spotlight(page))
  expect(spotlightRect.width).toBeGreaterThan(targetRect.width)
  expect(spotlightRect.height).toBeGreaterThan(targetRect.height)
}

const makeInert = (page: Page, selector: string) =>
  page.locator(selector).evaluate((el) => {
    ;(el as HTMLElement).inert = true
  })

const seeInert = (page: Page, selector: string, inert = true) =>
  expect.poll(() => page.locator(selector).evaluate((node) => (node as HTMLElement).inert)).toBe(inert)

const seeHighlighted = (page: Page, heading: string) =>
  expect(page.getByRole("heading", { name: heading })).toHaveAttribute("data-tour-highlighted", "")

let I: TourModel

test.describe("tour", () => {
  test.beforeEach(async ({ page }) => {
    I = new TourModel({ page })
    await page.goto("/tour/basic")
  })

  test("should open tour on click start", async ({ page }) => {
    // first step is centered
    await startButton(page).click()
    await I.seeContent()
    await seeContentIsCentered(page)
  })

  test.describe("action triggers", () => {
    test.beforeEach(async ({ page }) => {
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

  test("should close on escape", async ({ page }) => {
    await startButton(page).click()
    await I.seeContent()
    await I.pressKey("Escape")
    await I.dontSeeContent()
  })

  test("should restore focus to the start trigger on escape", async ({ page }) => {
    await startButton(page).click()
    await I.seeContent()
    await I.pressKey("Escape")
    await I.dontSeeContent()
    await expect(startButton(page)).toBeFocused()
  })

  test("should restore focus to the start trigger on close", async ({ page }) => {
    await startButton(page).click()
    await I.seeContent()
    await I.clickCloseTrigger()
    await I.dontSeeContent()
    await expect(startButton(page)).toBeFocused()
  })

  test.fixme("should align with spotlight (due to offset)", async ({ page }) => {
    await startButton(page).click()
    await I.pressKey("ArrowRight")
    await seeSpotlight(page)
    await seeSpotlightAroundTarget(page)
  })

  test("keyboard navigation", async ({ page }) => {
    await page.route("https://api.github.com/users/octocat", async (route) => {
      await route.fulfill({
        status: 200,
        body: JSON.stringify({
          name: "The Octocat",
          login: "octocat",
          id: 583231,
          avatar_url: "https://avatars.githubusercontent.com/u/583231?v=4",
        }),
      })
    })

    await startButton(page).click()
    await I.seeStep("step-0")
    await seeContentIsCentered(page)

    // data fetching step
    await I.pressKey("ArrowRight")
    await I.seeStep("step-1")
    await seeSpotlight(page)
    await seeTarget(page, "Step 1")

    // in overflow container
    await I.pressKey("ArrowRight")
    await I.seeStep("step-2")
    await seeSpotlight(page)
    await seeTarget(page, "Step 2")

    // iframe content
    await I.pressKey("ArrowRight")
    await I.seeStep("step-2a")
    await seeSpotlight(page)
    await seeIframeTarget(page, "Iframe Content")

    // Close to the bottom
    await I.pressKey("ArrowRight")
    await I.seeStep("step-3")
    await seeSpotlight(page)
    await seeTarget(page, "Step 3")

    // Bottom of the page
    await I.pressKey("ArrowRight")
    await I.seeStep("step-4")
    await seeSpotlight(page)
    await seeTarget(page, "Step 4")

    // final step
    await I.pressKey("ArrowRight")
    await I.seeStep("step-5")
    await I.seeTitle("all sorted!")
  })

  test("[rtl] arrow keys follow the reading direction", async ({ page, controls }) => {
    await mockStepRequest(page)
    await controls.select("dir", "rtl")
    await startButton(page).click()
    await I.seeStep("step-0")

    await I.pressKey("ArrowLeft")
    await I.seeStep("step-1")

    await I.pressKey("ArrowRight")
    await I.seeStep("step-0")
  })

  test("[no keyboard navigation] should do not advance", async ({ page, controls }) => {
    await controls.bool("keyboardNavigation", false)
    await startButton(page).click()

    await I.pressKey("ArrowRight") // should not do anything
    await seeContentIsCentered(page) // stay on the first step
  })

  test("[preventInteraction] restores the target's own inert state when the tour leaves it", async ({ page }) => {
    await mockStepRequest(page)
    await makeInert(page, "#step-1")

    await startButton(page).click()
    await I.seeStep("step-0")
    await I.clickActionTrigger("Next", { exact: true })
    await I.seeStep("step-1")

    await I.pressKey("Escape")
    await I.dontSeeContent()
    await seeInert(page, "#step-1")
  })

  test("[preventInteraction] follows changes while a step is open", async ({ page, controls }) => {
    await mockStepRequest(page)

    await startButton(page).click()
    await I.seeStep("step-0")
    await I.clickActionTrigger("Next", { exact: true })
    await I.seeStep("step-1")
    await seeInert(page, "#step-1")

    await controls.bool("preventInteraction", false)
    await seeInert(page, "#step-1", false)

    await controls.bool("preventInteraction", true)
    await seeInert(page, "#step-1")
  })

  test.fixme("[preventInteraction=true] should not allow interacting with target", async ({ page }) => {
    await startButton(page).click()
    await I.pressKey("ArrowRight")

    // double click on target to select text
    await target(page).selectText()

    // check if the window selection is still empty
    const selection = await textSelection(page)
    expect(selection).toBe("")
  })

  test.fixme("[preventInteraction=false] should allow interacting with target", async ({ page, controls }) => {
    await controls.bool("preventInteraction", false)

    await startButton(page).click()
    await I.pressKey("ArrowRight")

    // double click on target to select text
    await target(page).selectText()

    // check if the window selection is still empty
    const selection = await textSelection(page)
    expect(selection).toContain("Step 1")
  })
})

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

test.describe("tour / late target", () => {
  test.beforeEach(async ({ page }) => {
    I = new TourModel({ page })
    await page.clock.install()
    await page.goto("/tour/late-target")
  })

  test("should wait for a late target up to targetTimeout", async ({ page }) => {
    await startButton(page).click()

    // past the 3s default, still within the page's targetTimeout of 5s
    await page.clock.runFor(4000)
    await I.dontSeeContent()

    await page.getByRole("button", { name: "Show target" }).click()

    await I.seeContent()
    await I.seeTitle("Late target")
  })

  test("should end the tour when the target misses targetTimeout", async ({ page }) => {
    await startButton(page).click()
    await page.clock.runFor(5100)
    await expect(page.getByText('"TARGET.NOT_FOUND"')).toBeVisible()

    await page.getByRole("button", { name: "Show target" }).click()
    await page.clock.runFor(500)

    await I.dontSeeContent()
  })
})
