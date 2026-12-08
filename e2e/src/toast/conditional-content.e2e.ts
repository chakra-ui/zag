import { ToastModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: ToastModel

async function grabToastHeight() {
  return (await I.grabToastBox())?.height ?? 0
}

function showTitle(page: Page, show: boolean) {
  return page.getByLabel("Show title").setChecked(show)
}

function showDescription(page: Page, show: boolean) {
  return page.getByLabel("Show description").setChecked(show)
}

test.describe("toast / conditional content", () => {
  test.skip(process.env.FRAMEWORK === "preact", "This example is available in React, Solid, Vue, and Svelte")

  test.beforeEach(async ({ page }) => {
    I = new ToastModel({ page })
    await page.goto("/toast/conditional-content")
    await expect(page.getByRole("button", { name: "Create toast" })).toBeEnabled()
  })

  test("omits both references when neither title nor description renders", async ({ ui }) => {
    await ui.clickButton("Create toast")

    await I.seeToast("Your draft is ready.")
    await I.dontSeeTitle()
    await I.dontSeeDescription()
    await I.seeToastName("")
    await I.seeToastDescription("")
  })

  test("omits the title reference when only the description renders", async ({ page, ui }) => {
    await showDescription(page, true)
    await ui.clickButton("Create toast")

    await I.dontSeeTitle()
    await I.seeToastName("")
    await I.seeToastDescription("All changes are up to date.")
  })

  test("omits the description reference when only the title renders", async ({ page, ui }) => {
    await showTitle(page, true)
    await ui.clickButton("Create toast")

    await I.seeToastName("Draft saved")
    await I.dontSeeDescription()
    await I.seeToastDescription("")
  })

  test("references both parts when both render", async ({ page, ui }) => {
    await showTitle(page, true)
    await showDescription(page, true)
    await ui.clickButton("Create toast")

    await I.seeToastName("Draft saved")
    await I.seeToastDescription("All changes are up to date.")
  })

  test("updates the toast height when optional content mounts and unmounts", async ({ page, ui }) => {
    await ui.clickButton("Create toast")
    await I.seeToast("Your draft is ready.")
    await expect.poll(() => grabToastHeight()).toBeGreaterThan(0)
    const initialHeight = await grabToastHeight()

    await showTitle(page, true)
    await showDescription(page, true)
    await I.seeToastName("Draft saved")
    await I.seeToastDescription("All changes are up to date.")
    await expect.poll(() => grabToastHeight()).toBeGreaterThan(initialHeight)

    await showTitle(page, false)
    await showDescription(page, false)
    await I.dontSeeTitle()
    await I.dontSeeDescription()
    await expect.poll(() => grabToastHeight()).toBeCloseTo(initialHeight, 0)
  })

  test("updates the title reference when the title mounts, unmounts, and mounts again", async ({ page, ui }) => {
    await showDescription(page, true)
    await ui.clickButton("Create toast")

    await I.dontSeeTitle()
    await I.seeToastName("")
    await I.seeToastDescription("All changes are up to date.")

    await showTitle(page, true)
    await I.seeToastName("Draft saved")
    await I.seeToastDescription("All changes are up to date.")

    await showTitle(page, false)
    await I.dontSeeTitle()
    await I.seeToastName("")
    await I.seeToastDescription("All changes are up to date.")

    await showTitle(page, true)
    await I.seeToastName("Draft saved")
    await I.seeToastDescription("All changes are up to date.")
  })

  test("updates the description reference when the description mounts, unmounts, and mounts again", async ({
    page,
    ui,
  }) => {
    await showTitle(page, true)
    await ui.clickButton("Create toast")

    await I.seeToastName("Draft saved")
    await I.dontSeeDescription()
    await I.seeToastDescription("")

    await showDescription(page, true)
    await I.seeToastName("Draft saved")
    await I.seeToastDescription("All changes are up to date.")

    await showDescription(page, false)
    await I.seeToastName("Draft saved")
    await I.dontSeeDescription()
    await I.seeToastDescription("")

    await showDescription(page, true)
    await I.seeToastName("Draft saved")
    await I.seeToastDescription("All changes are up to date.")
  })
})
