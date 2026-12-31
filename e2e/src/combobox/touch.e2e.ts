import { ComboboxModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ComboboxModel

test.describe("combobox / touch", () => {
  test.use({ hasTouch: true })

  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/basic")
  })

  async function tapToSelect(label: string) {
    await I.clickTrigger({ interactionType: "touch" })
    await I.seeContent()

    await I.clickItem(label, { interactionType: "touch" })
    await I.dontSeeContent()
  }

  test("tapping the trigger opens the list without focusing the input", async () => {
    await I.clickTrigger({ interactionType: "touch" })
    await I.seeContent()
    await I.dontSeeInputIsFocused()
  })

  test("tapping an item closes the list without focusing the input", async () => {
    await tapToSelect("Zambia")
    await I.seeInputValue("Zambia")
    await I.dontSeeInputIsFocused()
  })

  test("tapping the clear trigger clears without focusing the input", async () => {
    await tapToSelect("Zambia")
    await I.clickClearTrigger({ interactionType: "touch" })
    await I.seeInputValue("")
    await I.dontSeeInputIsFocused()
  })

  test("tapping the clear trigger while typing keeps the input focused", async () => {
    await I.clickInput({ interactionType: "touch" })
    await I.type("Zam")
    await I.clickItem("Zambia", { interactionType: "touch" })
    await I.seeInputIsFocused()

    await I.clickClearTrigger({ interactionType: "touch" })
    await I.seeInputValue("")
    await I.seeInputIsFocused()
  })

  test("clicking the clear trigger with a mouse focuses the input", async () => {
    await tapToSelect("Zambia")
    await I.clickClearTrigger({ interactionType: "mouse" })
    await I.seeInputValue("")
    await I.seeInputIsFocused()
  })
})
