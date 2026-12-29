import { SwitchModel, TooltipModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

test.describe("switch / disabled-tooltip", () => {
  test("a disabled switch still opens its tooltip on hover", async ({ page }) => {
    const I = new SwitchModel({ page })
    const tooltip = new TooltipModel({ page })
    await page.goto("/switch/disabled-tooltip")
    await I.seeIsDisabled()

    await tooltip.hoverTrigger()
    await tooltip.seeContent()
  })
})
