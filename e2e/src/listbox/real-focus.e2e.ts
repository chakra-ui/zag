import { ListboxModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { isInViewport } from "../../_utils"

const item = (page: Page, label: string) => page.locator("[data-listbox-item]", { hasText: label })

async function seeItemInView(page: Page, label: string) {
  expect(await isInViewport(page.locator("[data-listbox-content]"), item(page, label))).toBe(true)
}

let I: ListboxModel

test.describe("listbox / real focus", () => {
  test.beforeEach(async ({ page, controls }) => {
    I = new ListboxModel({ page })
    await page.goto("/listbox/basic")
    await controls.bool("virtualFocus", false)
  })

  test("tabbing in focuses the first item", async ({ page }) => {
    await page.click("main.listbox", { position: { x: 300, y: 30 }, force: true })
    await page.keyboard.press("Tab")
    await I.seeItemIsFocused("Andorra")
  })

  test("Space selects the focused item without scrolling the list", async ({ page, ui }) => {
    await page.click("main.listbox", { position: { x: 300, y: 30 }, force: true })
    await page.keyboard.press("Tab")
    await I.seeItemIsFocused("Andorra")
    await ui.watchScroll()

    await I.pressKey("Space")
    await I.seeItemIsSelected("Andorra")
    await ui.dontSeeScroll()
  })

  test("arrow keys and typeahead move focus", async ({ page }) => {
    await page.click("main.listbox", { position: { x: 300, y: 30 }, force: true })
    await page.keyboard.press("Tab")
    await I.pressKey("ArrowDown")
    await I.seeItemIsFocused("United Arab Emirates")
    await I.pressKey("End")
    await I.seeItemIsFocused("Zimbabwe")
    await seeItemInView(page, "Zimbabwe")
    await I.type("af")
    await I.seeItemIsFocused("Afghanistan")
  })

  test("clicking an item focuses and selects it", async () => {
    await I.clickItem("Afghanistan (AF)")
    await I.seeItemIsFocused("Afghanistan (AF)")
    await I.seeItemIsSelected("Afghanistan (AF)")
  })

  test("tabbing out and back returns to the highlighted item", async ({ page }) => {
    await page.click("main.listbox", { position: { x: 300, y: 30 }, force: true })
    await page.keyboard.press("Tab")
    await I.pressKey("ArrowDown")
    await page.keyboard.press("Shift+Tab")
    await I.dontSeeListIsFocused()
    await page.keyboard.press("Tab")
    await I.seeItemIsFocused("United Arab Emirates")
  })
})
