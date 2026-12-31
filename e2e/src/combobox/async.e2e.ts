import { ComboboxModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"
import { mockSwapiPeople } from "./_swapi"

let I: ComboboxModel

test.describe("combobox / async", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
  })

  test("should filter server results as user types", async ({ page }) => {
    await mockSwapiPeople(page)

    await page.goto("/combobox/async")
    await I.clickInput()
    await I.type("lan")
    await I.seeContent()

    await I.seeItem("Lando Calrissian")
    await I.dontSeeItem("Leia Organa")
    await I.dontSeeItem("Luke Skywalker")
  })

  test("should select fetched item", async ({ page }) => {
    await mockSwapiPeople(page)

    await page.goto("/combobox/async")
    await I.clickInput()
    await I.type("luk")
    await I.seeContent()
    await I.clickItem("Luke Skywalker")

    await I.seeInputValue("Luke Skywalker")
    await expect(page.getByTestId("selected-value")).toContainText("Luke Skywalker")
  })

  test("[a11y] should announce the result count after typing", async ({ page, ui }) => {
    await mockSwapiPeople(page)

    await page.goto("/combobox/async")
    await I.clickInput()
    await I.type("lan")
    await I.seeItem("Lando Calrissian")
    await expect(ui.liveRegion()).toHaveText("1 result")

    await I.type("zzz")
    await expect(ui.liveRegion()).toHaveText("No results")
  })

  test("[a11y] should mark the listbox busy and not announce no results while loading", async ({ page, ui }) => {
    let release!: () => void
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    await mockSwapiPeople(page, { gate })

    await page.goto("/combobox/async")
    await I.clickTrigger()
    await I.seeContent()
    await I.dontSeeListIsBusy()

    await I.focusInput()
    await I.type("zzz")
    await I.seeListIsBusy()
    await expect(ui.liveRegion()).toHaveText("Loading results")
    // still loading well past the settle delay: no premature "No results"
    await ui.wait(1500)
    await expect(ui.liveRegion()).toHaveText("Loading results")

    release()
    await expect(ui.liveRegion()).toHaveText("No results")
  })

  test("a failed request shows an error, and retrying loads the results", async ({ page, ui }) => {
    let fails = true
    await mockSwapiPeople(page)
    await page.route("https://swapi.py4e.com/api/people/*", (route) => (fails ? route.abort() : route.fallback()))

    await page.goto("/combobox/async")
    await I.clickTrigger()
    await ui.see("Couldn’t load people.")

    fails = false
    await ui.clickButton("Retry")
    await I.seeItem("Luke Skywalker")
    await ui.dontSee("Couldn’t load people.")
  })

  test("the highlight moves to the first result once results arrive", async ({ page }) => {
    await mockSwapiPeople(page)

    await page.goto("/combobox/async")
    await I.focusInput()
    await I.type("l")
    await I.seeItem("Leia Organa")
    await I.pressKey("ArrowDown")
    await I.seeHighlightedItem()

    await I.type("an")
    await I.seeItems(["Lando Calrissian"])
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.seeInputValue("Lando Calrissian")
  })
})
