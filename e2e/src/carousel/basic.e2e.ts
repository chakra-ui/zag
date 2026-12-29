import { CarouselModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: CarouselModel

test.describe("carousel / basic", () => {
  test.beforeEach(async ({ page }) => {
    I = new CarouselModel({ page })
    await page.goto("/carousel/basic")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("renders correctly", async () => {
    await I.seeNumberOfItems(6)
    await I.seeIndicatorIsCurrent(0)
    await I.seeItemIsInView(0)
    await I.seeItemIsInView(1)
    await I.dontSeeItemIsInView(2)
  })

  test("screen readers only reach the slides in view", async ({ page }) => {
    await expect(page.getByRole("group", { name: "1 of 6" })).toBeVisible()
    await expect(page.getByRole("group", { name: "3 of 6" })).toHaveCount(0)

    await I.clickNextTrigger()
    await expect(page.getByRole("group", { name: "3 of 6" })).toBeVisible()
    await expect(page.getByRole("group", { name: "1 of 6" })).toHaveCount(0)
  })

  test("next/prev buttons navigate carousel", async () => {
    await I.seePreviousTriggerIsDisabled()

    await I.clickNextTrigger()
    await I.seeIndicatorIsCurrent(1)
    await I.dontSeePreviousTriggerIsDisabled()
  })

  test("rapid next trigger clicks settle on the last page without desync", async () => {
    await I.doubleClickNextTrigger()

    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsInView(4)
    await I.seeItemIsInView(5)
    await I.seeNextTriggerIsDisabled()
  })

  test("clicking indicator scrolls to correct slide", async () => {
    await I.clickIndicator(2)
    await I.seeIndicatorIsCurrent(2)

    await I.seeItemIsInView(4)
    await I.seeItemIsInView(5)
  })

  test("indicator keyboard navigation", async () => {
    await I.focusIndicator(0)
    await I.pressKey("ArrowRight")
    await I.seeItemIsInView(1)
  })

  test("scroll to a specific index via button", async ({ page }) => {
    await page.getByRole("button", { name: "Scroll to 4" }).click()
    await I.seeItemIsInView(4)
  })

  test("turning loop on wraps in both directions", async ({ controls }) => {
    await controls.bool("loop", true)

    await I.dontSeePreviousTriggerIsDisabled()

    await I.waitForScrollSettle()

    await I.clickPreviousTrigger()
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsInView(4)
    await I.seeItemIsInView(5)

    await I.clickNextTrigger()
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(0)
    await I.seeItemIsInView(0)
    await I.seeItemIsInView(1)
  })
})
