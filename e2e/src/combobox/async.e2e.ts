import { ComboboxModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: ComboboxModel
const swapiPeople = ["Luke Skywalker", "Leia Organa", "Lando Calrissian", "Han Solo"]

const mockSwapiPeople = async (page: Page, options: { gate?: Promise<void> } = {}) => {
  await page.route("https://swapi.py4e.com/api/people/*", async (route) => {
    const search = new URL(route.request().url()).searchParams.get("search")?.toLowerCase() ?? ""
    // hold filtered requests until the test releases them, to observe the loading state
    if (search && options.gate) await options.gate
    const people = swapiPeople
      .filter((name) => name.toLowerCase().includes(search))
      .map((name, index) => ({ name, url: `https://swapi.py4e.com/api/people/${index + 1}/` }))

    // superseded requests are aborted by the page while held
    await route
      .fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          count: people.length,
          next: null,
          previous: null,
          results: people,
        }),
      })
      .catch(() => {})
  })
}

test.describe("combobox / async", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
  })

  test("should filter server results as user types", async ({ page }) => {
    await mockSwapiPeople(page)

    await page.goto("/combobox/async")
    await I.clickInput()
    await I.typeInInput("lan")
    await I.seeContent()

    await I.seeItem("Lando Calrissian")
    await I.dontSeeItem("Leia Organa")
    await I.dontSeeItem("Luke Skywalker")
  })

  test("should select fetched item", async ({ page }) => {
    await mockSwapiPeople(page)

    await page.goto("/combobox/async")
    await I.clickInput()
    await I.typeInInput("luk")
    await I.seeContent()
    await I.clickItem("Luke Skywalker")

    await I.seeInputValue("Luke Skywalker")
    await expect(page.getByTestId("selected-value")).toContainText("Luke Skywalker")
  })

  test("[a11y] should announce the result count after typing", async ({ page, ui }) => {
    await mockSwapiPeople(page)

    await page.goto("/combobox/async")
    await I.clickInput()
    await I.typeInInput("lan")
    await I.seeItem("Lando Calrissian")
    await expect(ui.liveRegion()).toHaveText("1 result")

    await I.typeInInput("zzz")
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

    await I.typeInInput("zzz")
    await I.seeListIsBusy()
    await expect(ui.liveRegion()).toHaveText("Loading results")
    // still loading well past the settle delay: no premature "No results"
    await ui.wait(1500)
    await expect(ui.liveRegion()).toHaveText("Loading results")

    release()
    await expect(ui.liveRegion()).toHaveText("No results")
  })
})
