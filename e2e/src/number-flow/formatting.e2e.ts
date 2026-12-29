import { NumberFlowModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import type { controls as controlsFor } from "../../_utils"
import { open, grabRendered, waitForSettled } from "./_utils"

type Controls = ReturnType<typeof controlsFor>

let I: NumberFlowModel

async function seeRenderedValueMatchesLabel(page: Page) {
  expect(await grabRendered(page)).toBe(await I.grabValueText())
}

async function seeValue(page: Page, value: string) {
  await I.seeValueText(value)
  expect(await grabRendered(page)).toBe(value)
}

async function clickTestIdAndSettle(page: Page, id: string) {
  await page.getByTestId(id).click()
  await waitForSettled(page)
}

async function seePresetRendersWhatItAnnounces(page: Page, controls: Controls, preset: string) {
  await controls.select("preset", preset)
  await waitForSettled(page)
  await seeRenderedValueMatchesLabel(page)

  await clickTestIdAndSettle(page, "increase")
  await seeRenderedValueMatchesLabel(page)

  await clickTestIdAndSettle(page, "decrease")
  await seeRenderedValueMatchesLabel(page)
}

test.describe("number flow / formatting", () => {
  test.beforeEach(async ({ page }) => {
    I = new NumberFlowModel({ page })
    await open(page, "/number-flow/formatting")
  })

  test("should render what it announces for usd", async ({ page, controls }) => {
    await seePresetRendersWhatItAnnounces(page, controls, "usd")
  })

  test("should render what it announces for eur", async ({ page, controls }) => {
    await seePresetRendersWhatItAnnounces(page, controls, "eur")
  })

  test("should render what it announces for percent", async ({ page, controls }) => {
    await seePresetRendersWhatItAnnounces(page, controls, "percent")
  })

  test("should render what it announces for arabic", async ({ page, controls }) => {
    await seePresetRendersWhatItAnnounces(page, controls, "arabic")
  })

  test("should render what it announces for plain", async ({ page, controls }) => {
    await seePresetRendersWhatItAnnounces(page, controls, "plain")
  })

  test("should roll non-latin numerals", async ({ page, controls }) => {
    await controls.select("preset", "arabic")
    await waitForSettled(page)
    await seeValue(page, "١٬٢٣٤")

    await clickTestIdAndSettle(page, "decrease")
    await seeValue(page, "١٬١٣٤")
  })
})
