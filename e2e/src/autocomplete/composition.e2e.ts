import { AutocompleteModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const output = (page: Page) => page.getByTestId("output")

async function seeValue(page: Page, value: string) {
  await expect(output(page)).toContainText(`value: ${JSON.stringify(value)}`)
}

let I: AutocompleteModel

test.describe("autocomplete / composition", () => {
  test.beforeEach(async ({ page }) => {
    I = new AutocompleteModel({ page })
    await page.goto("/autocomplete/basic")
  })

  test("the first composed character stays when it opens the list", async ({ page, ui }) => {
    await I.focusInput()
    await I.setComposition("c")

    await I.seeContent()
    await ui.seeKeepsValue(page.locator("[data-autocomplete-input]"), "c")
  })

  test("the value changes once the composition ends", async ({ page }) => {
    await I.focusInput()
    await I.setComposition("ca")
    await I.seeContent()
    await seeValue(page, "")

    await I.commitComposition("ca")

    await I.seeInputValue("ca")
    await seeValue(page, "ca")
  })

  test("picking a suggestion replaces the composed text", async ({ page }) => {
    await I.focusInput()
    await I.setComposition("ca")
    await I.clickItem("Canada")

    await I.seeInputValue("Canada")
    await seeValue(page, "Canada")
  })
})
