import { DialogModel, PopoverModel, TooltipModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

// machine defaults
const OPEN_DELAY = 400

const advance = (page: Page, ms: number) => page.clock.runFor(ms)

test.describe("tooltip / on a popover trigger", () => {
  let tip: TooltipModel
  let popover: PopoverModel

  test.beforeEach(async ({ page }) => {
    tip = new TooltipModel({ page })
    popover = new PopoverModel({ page })
    await page.clock.install()
    await page.goto("/popover/tooltip")
  })

  test("pressing the trigger swaps the tooltip for the popover", async ({ page }) => {
    await tip.hoverTrigger()
    await advance(page, OPEN_DELAY)
    await tip.seeContent()

    await popover.clickTrigger()
    await popover.seeContent()
    await tip.dontSeeContent()
  })

  test("closing the popover with escape doesn't reopen the tooltip", async ({ page }) => {
    await popover.clickTrigger()
    await popover.seeContent()

    await popover.pressKey("Escape")
    await popover.dontSeeContent()
    await popover.seeTriggerIsFocused()
    await advance(page, OPEN_DELAY)
    await tip.dontSeeContent()
  })
})

test.describe("tooltip / in a dialog", () => {
  let tip: TooltipModel
  let dialog: DialogModel

  test.beforeEach(async ({ page }) => {
    tip = new TooltipModel({ locator: page.getByRole("dialog").getByRole("button", { name: "Hover me" }) })
    dialog = new DialogModel({ page })
    await page.clock.install()
    await page.goto("/tooltip/dialog")
    await dialog.clickTrigger()
    await dialog.seeContent()
  })

  test("escape closes the tooltip first, then the dialog", async ({ page }) => {
    await tip.hoverTrigger()
    await advance(page, OPEN_DELAY)
    await tip.seeContent()

    await tip.pressKey("Escape")
    await tip.dontSeeContent()
    await dialog.seeContent()

    await dialog.pressKey("Escape")
    await dialog.dontSeeContent()
  })
})

test.describe("tooltip / controlled in a dialog", () => {
  let tip: TooltipModel
  let dialog: DialogModel

  const changes = (page: Page) => page.getByRole("status", { name: "Changes" })

  test.beforeEach(async ({ page }) => {
    tip = new TooltipModel({ page })
    dialog = new DialogModel({ page })
    await page.clock.install()
    await page.goto("/tooltip/controlled-in-dialog")
    await dialog.clickTrigger()
    await dialog.seeContent()
  })

  test("kept open after escape, lets the next escape close the dialog", async ({ page }) => {
    await page.getByRole("checkbox", { name: "Keep open" }).check()
    await tip.hoverTrigger()
    await advance(page, OPEN_DELAY)
    await tip.seeContent()

    await tip.pressKey("Escape")
    await expect(changes(page)).toHaveText("opened, closed")
    await tip.seeContent()
    await dialog.seeContent()

    await dialog.pressKey("Escape")
    await dialog.dontSeeContent()
  })

  test("closes when its trigger is removed", async ({ page }) => {
    await page.getByRole("button", { name: "Remove trigger" }).focus()
    await tip.hoverTrigger()
    await advance(page, OPEN_DELAY)
    await tip.seeContent()

    await tip.pressKey("Enter")
    await expect(page.getByRole("tooltip")).toBeHidden()
    await expect(changes(page)).toHaveText("opened, closed")
  })

  test("kept open after its trigger is removed, asks to close only once", async ({ page }) => {
    await page.getByRole("checkbox", { name: "Keep open" }).check()
    await page.getByRole("button", { name: "Remove trigger" }).focus()
    await tip.hoverTrigger()
    await advance(page, OPEN_DELAY)
    await tip.seeContent()

    await tip.pressKey("Enter")
    await expect(changes(page)).toHaveText("opened, closed")
    await advance(page, OPEN_DELAY)
    await expect(changes(page)).toHaveText("opened, closed")
    await expect(page.getByRole("tooltip")).toBeVisible()
  })
})
