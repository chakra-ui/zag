import { TourModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { approximatelyEqual, rect, textSelection } from "../../_utils"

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
