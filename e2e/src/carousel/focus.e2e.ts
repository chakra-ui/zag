import { CarouselModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { part } from "../../_utils"

const viewport = (page: Page) => page.locator(part("carousel", "viewport"))

const item = (page: Page, index: number) => page.locator(`${part("carousel", "item")}[data-index="${index}"]`)

let I: CarouselModel

test.describe("carousel / focus", () => {
  // The last slide's, out of view at first
  const addField = async (page: Page) => {
    await item(page, 5).evaluate((el) => {
      const input = document.createElement("input")
      input.setAttribute("aria-label", "Note")
      el.append(input)
    })
    return page.getByLabel("Note")
  }

  test.beforeEach(async ({ page }) => {
    I = new CarouselModel({ page })
    await page.goto("/carousel/basic")
  })

  test("the next trigger keeps focus on the last page", async () => {
    await I.focusNextTrigger()
    await I.pressKey("Enter")
    await I.seeIndicatorIsCurrent(1)
    await I.pressKey("Enter")
    await I.seeIndicatorIsCurrent(2)
    await I.seeNextTriggerIsDisabled()
    await I.seeNextTriggerIsFocused()

    await I.pressKey("Enter")
    await I.seeIndicatorIsCurrent(2)
  })

  test("the previous trigger keeps focus on the first page", async () => {
    await I.clickNextTrigger()
    await I.seeIndicatorIsCurrent(1)
    await I.focusPreviousTrigger()
    await I.pressKey("Enter")
    await I.seeIndicatorIsCurrent(0)
    await I.seePreviousTriggerIsDisabled()
    await I.seePreviousTriggerIsFocused()
  })

  test("the viewport is a tab stop only while the slides have no controls", async ({ page }) => {
    await expect(viewport(page)).toHaveAttribute("tabindex", "0")
    await addField(page)
    await expect(viewport(page)).toHaveAttribute("tabindex", "-1")
  })

  test("tabbing to a slide out of view goes to its page", async ({ page }) => {
    const field = await addField(page)
    await I.focusNextTrigger()
    await I.pressKey("Shift+Tab")
    await expect(field).toBeFocused()
    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsInView(5)
  })

  test("pressing a field in a slide out of view leaves the page", async ({ page }) => {
    const field = await addField(page)
    // A press focuses without scrolling
    await field.dispatchEvent("pointerdown", { pointerType: "mouse" })
    await field.evaluate((el) => el.focus({ preventScroll: true }))
    await expect(field).toBeFocused()
    await I.seeIndicatorIsCurrent(0)
  })
})
