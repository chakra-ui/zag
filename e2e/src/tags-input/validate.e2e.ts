import { TagsInputModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: TagsInputModel

test.describe("tags-input / validate", () => {
  test.beforeEach(async ({ page }) => {
    I = new TagsInputModel({ page })
    await page.goto("/tags-input/validate")
  })

  test("pasting validates each tag", async ({ ui }) => {
    await I.focusInput()
    await I.paste("svelte,React,solid")
    await I.seeItems(["react", "vue", "svelte", "solid"])
    await I.seeInputValue("")
    await ui.see("Invalid: React")
  })

  test("pasting only invalid tags keeps the text", async ({ ui }) => {
    await I.focusInput()
    await I.paste("React,Vue")
    await I.seeItems(["react", "vue"])
    await I.seeInputValue("React,Vue")
    await ui.see("Invalid: React, Vue")
  })
})
