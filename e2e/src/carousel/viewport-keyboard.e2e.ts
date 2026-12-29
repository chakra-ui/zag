import { CarouselModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { part } from "../../_utils"

const item = (page: Page, index: number) => page.locator(`${part("carousel", "item")}[data-index="${index}"]`)

let I: CarouselModel

test.describe("carousel / viewport keyboard", () => {
  test.beforeEach(async ({ page }) => {
    I = new CarouselModel({ page })
    await page.goto("/carousel/basic")
  })

  test("arrow keys, Home and End change the page", async () => {
    await I.focusViewport()
    await I.pressKey("ArrowRight")
    await I.seeIndicatorIsCurrent(1)
    await I.pressKey("ArrowLeft")
    await I.seeIndicatorIsCurrent(0)
    await I.pressKey("End")
    await I.seeIndicatorIsCurrent(2)
    await I.pressKey("Home")
    await I.seeIndicatorIsCurrent(0)
  })

  test("arrow keys follow the reading direction in rtl", async ({ controls }) => {
    await controls.select("dir", "rtl")
    await I.focusViewport()
    await I.pressKey("ArrowLeft")
    await I.seeIndicatorIsCurrent(1)
    await I.pressKey("ArrowRight")
    await I.seeIndicatorIsCurrent(0)
  })

  test("arrow keys keep their direction in a vertical rtl carousel", async ({ controls }) => {
    await controls.select("orientation", "vertical")
    await controls.select("dir", "rtl")
    await I.focusViewport()
    await I.pressKey("ArrowRight")
    await I.seeIndicatorIsCurrent(1)
    await I.pressKey("ArrowLeft")
    await I.seeIndicatorIsCurrent(0)
  })

  test("a text field in a slide keeps its keys", async ({ page }) => {
    await I.clickNextTrigger()
    await I.seeIndicatorIsCurrent(1)

    await item(page, 2).evaluate((el) => {
      const input = document.createElement("input")
      input.setAttribute("aria-label", "Note")
      el.append(input)
    })
    const input = page.getByRole("textbox", { name: "Note" })
    await input.fill("hello")

    await I.pressKey("Home")
    await I.pressKey("ArrowRight")
    await I.type("X")
    await expect(input).toHaveValue("hXello")

    await I.pressKey("End")
    await I.pressKey("ArrowLeft")
    await I.type("Y")
    await expect(input).toHaveValue("hXellYo")
    await I.seeIndicatorIsCurrent(1)
  })
})
