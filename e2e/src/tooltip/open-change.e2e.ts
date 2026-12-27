import { TooltipModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

// machine defaults
const OPEN_DELAY = 400

const advance = (page: Page, ms: number) => page.clock.runFor(ms)

const changes = (page: Page) => page.getByRole("status", { name: "Changes" })

let I: TooltipModel

test.describe("tooltip / open change", () => {
  test.beforeEach(async ({ page }) => {
    I = new TooltipModel({ page })
    await page.clock.install()
    await page.goto("/tooltip/open-change")
  })

  test("reports nothing when the pointer leaves during the open delay", async ({ page }) => {
    await I.hoverTrigger()
    await I.unhoverTrigger()
    await advance(page, OPEN_DELAY)
    await I.dontSeeContent()
    await expect(changes(page)).toBeEmpty()
  })

  test("reports nothing when the trigger is pressed during the open delay", async ({ page }) => {
    await I.hoverTrigger()
    await I.clickTrigger()
    await advance(page, OPEN_DELAY)
    await I.dontSeeContent()
    await expect(changes(page)).toBeEmpty()
  })

  test("doesn't open when its trigger is removed during the open delay", async ({ page }) => {
    await page.getByRole("button", { name: "Remove trigger" }).focus()
    await I.hoverTrigger()
    await I.pressKey("Enter")
    await advance(page, OPEN_DELAY)
    await expect(page.getByRole("tooltip")).toBeHidden()
    await expect(changes(page)).toBeEmpty()
  })

  test("closes when its trigger is removed", async ({ page }) => {
    await page.getByRole("button", { name: "Remove trigger" }).focus()
    await I.hoverTrigger()
    await advance(page, OPEN_DELAY)
    await I.seeContent()

    await I.pressKey("Enter")
    await expect(page.getByRole("tooltip")).toBeHidden()
    await expect(changes(page)).toHaveText("opened, closed")
  })
})
