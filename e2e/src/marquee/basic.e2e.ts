import { expect, test, type Page } from "../../_test"

const root = (page: Page) => page.getByRole("region", { name: "Marquee content" })

test.describe("marquee / playing", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/marquee/basic")
  })

  test("pause and play set data-playing and data-paused", async ({ page }) => {
    await expect(root(page)).toHaveAttribute("data-playing", "")
    await expect(root(page)).not.toHaveAttribute("data-paused")

    await page.getByRole("button", { name: "Pause" }).click()
    await expect(root(page)).not.toHaveAttribute("data-playing")
    await expect(root(page)).toHaveAttribute("data-paused", "")

    await page.getByRole("button", { name: "Play" }).click()
    await expect(root(page)).toHaveAttribute("data-playing", "")
    await expect(root(page)).not.toHaveAttribute("data-paused")
  })

  test("hover holds the marquee without changing playing", async ({ page, controls }) => {
    await controls.bool("pauseOnInteraction", true)

    await root(page).hover()
    await expect(root(page)).toHaveAttribute("data-paused", "")
    await expect(root(page)).toHaveAttribute("data-playing", "")

    await page.mouse.move(0, 0)
    await expect(root(page)).not.toHaveAttribute("data-paused")
  })

  test("leaving after a hover keeps a pause", async ({ page, controls }) => {
    await controls.bool("pauseOnInteraction", true)
    await page.getByRole("button", { name: "Pause" }).click()

    await root(page).hover()
    await page.mouse.move(0, 0)

    await expect(root(page)).toHaveAttribute("data-paused", "")
    await expect(page.getByText("Status: Paused")).toBeVisible()
  })

  test("a hover ending doesn't release a focus hold", async ({ page, controls }) => {
    await controls.bool("pauseOnInteraction", true)
    await page
      .locator("[data-marquee-content]")
      .first()
      .evaluate((content) => {
        const link = document.createElement("a")
        link.href = "#"
        link.textContent = "Headline"
        content.append(link)
      })

    await page.getByRole("link", { name: "Headline" }).focus()
    await root(page).hover()
    await page.mouse.move(0, 0)
    await expect(root(page)).toHaveAttribute("data-paused", "")

    await page.getByRole("button", { name: "Play" }).focus()
    await expect(root(page)).not.toHaveAttribute("data-paused")
  })
})
