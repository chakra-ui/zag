import { MenuModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: MenuModel

// the content mounts through presence, a render after the menu opens
test.describe("menu / presence", () => {
  test.beforeEach(async ({ page }) => {
    I = new MenuModel({ page })
  })

  test("should close on escape pressed before the next frame", async ({ page }) => {
    const t0 = new Date("2025-06-01T12:00:00")
    await page.clock.install({ time: t0 })
    await page.goto("/menu/presence")

    await page.clock.pauseAt(new Date(t0.getTime() + 60_000))

    await I.clickTrigger()
    await I.seeContent()
    await I.pressKey("Escape")
    await I.dontSeeTriggerIsExpanded()

    await page.clock.resume()
    await I.dontSeeContent()

    await I.clickTrigger()
    await I.seeContent()
  })
})
