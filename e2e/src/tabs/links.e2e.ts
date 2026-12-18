import { TabsModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: TabsModel

async function goto(page: Page, query = "") {
  await page.goto(`/tabs/with-link${query}`)
  await expect(page.locator("main.tabs")).toHaveAttribute("data-ready", "true")
}

test.describe("tabs with links", () => {
  test.skip(!!process.env.FRAMEWORK && process.env.FRAMEWORK !== "react", "React example")

  test.beforeEach(async ({ page }) => {
    I = new TabsModel({ page })
  })

  test("API selection does not navigate", async ({ page }) => {
    await goto(page)
    const url = page.url()

    await page.getByRole("button", { name: "Select Agnes with API" }).click()

    await I.seeTriggerIsSelected("Agnes Obel")
    await expect(page).toHaveURL(url)
  })

  test("controlled prop changes do not navigate", async ({ page }) => {
    await goto(page, "?controlled=true")
    const url = page.url()

    await page.getByRole("button", { name: "Select Joke with prop" }).click()

    await I.seeTriggerIsSelected("Joke")
    await expect(page).toHaveURL(url)
  })

  test("pointer activation selects and follows the link", async ({ page }) => {
    await goto(page)

    await I.clickTrigger("Agnes Obel")

    await I.seeTriggerIsSelected("Agnes Obel")
    await expect(page).toHaveURL(/#agnes$/)
  })

  test("shift-click leaves the link to the browser", async ({ page, context }) => {
    await goto(page)
    const url = page.url()

    const popup = context.waitForEvent("page")
    await I.clickTrigger("Agnes Obel", { modifiers: ["Shift"] })
    await (await popup).close()

    await I.seeTriggerIsSelected("Nils Frahm")
    await expect(page).toHaveURL(url)
  })

  test("alt-click leaves the link to the browser", async ({ page }) => {
    await goto(page)
    const url = page.url()

    const download = page.waitForEvent("download")
    await I.clickTrigger("Agnes Obel", { modifiers: ["Alt"] })
    await download

    await I.seeTriggerIsSelected("Nils Frahm")
    await expect(page).toHaveURL(url)
  })

  test("automatic keyboard activation follows the link", async ({ page }) => {
    await goto(page, "?automatic=true")
    await I.focusTrigger("Nils Frahm")

    await I.pressKey("ArrowRight")

    await I.seeTriggerIsSelected("Agnes Obel")
    await expect(page).toHaveURL(/#agnes$/)
  })

  test("automatic keyboard navigation can be canceled", async ({ page }) => {
    await goto(page, "?automatic=true&native=true&cancel=true")
    const url = page.url()
    await I.focusTrigger("Nils Frahm")

    await I.pressKey("ArrowRight")

    await I.seeTriggerIsSelected("Agnes Obel")
    await expect(page).toHaveURL(url)
  })

  test("manual keyboard navigation follows the link only on Enter", async ({ page }) => {
    await goto(page, "?native=true")
    const url = page.url()
    await I.focusTrigger("Nils Frahm")

    await I.pressKey("ArrowRight")
    await I.seeTriggerIsFocused("Agnes Obel")
    await I.seeTriggerIsSelected("Nils Frahm")
    await expect(page).toHaveURL(url)

    await I.pressKey("Enter")
    await I.seeTriggerIsSelected("Agnes Obel")
    await expect(page).toHaveURL(/#agnes$/)
  })
})
