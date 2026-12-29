import { TagsInputModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

/** Adds a tag through the input, which then clears and keeps focus */
async function addTag(value: string) {
  await I.addItem(value)
  await I.seeInputValue("")
  await I.seeInputIsFocused()
}

let I: TagsInputModel

test.describe("tags-input / form", () => {
  test.beforeEach(async ({ page }) => {
    I = new TagsInputModel({ page })
    await page.goto("/tags-input/form")
  })

  test("native submit reflects tags added after mount", async ({ ui }) => {
    await addTag("Svelte")
    await ui.clickButton("Submit")
    await ui.seeTextValue("[data-testid=last-submit]", "React, Vue, Svelte")
  })

  test("native submit reflects tags removed after mount", async ({ ui }) => {
    await I.clickItemRemoveTrigger("Vue", { force: true })
    await I.dontSeeItem("Vue")
    await ui.clickButton("Submit")
    await ui.seeTextValue("[data-testid=last-submit]", "React")
  })

  test("native submit reflects cleared tags", async ({ ui }) => {
    await I.clickClearTrigger({ force: true })
    await I.seeNumberOfItems(0)
    await ui.clickButton("Submit")
    await ui.seeTextValue("[data-testid=last-submit]", "")
  })
})
