import { ColorPickerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: ColorPickerModel

const live = (page: Page) => page.getByLabel("Live value", { exact: true })
const committed = (page: Page) => page.getByLabel("Committed value", { exact: true })

async function seeCommittedIsLive(page: Page) {
  await expect(committed(page)).toHaveText((await live(page).textContent()) ?? "")
}

test.describe("color-picker / change end", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/change-end")
    await expect(live(page)).toHaveText("#258CF4")
    await expect(committed(page)).toHaveText("#258CF4")
  })

  test("an area drag commits when it ends", async ({ page }) => {
    await I.pressAreaAt({ x: 0.5, y: 0.5 })
    await I.moveAreaPointerTo({ x: 0.05, y: 0.5 })
    await expect(live(page)).not.toHaveText("#258CF4")
    await expect(committed(page)).toHaveText("#258CF4")

    await I.releasePointer()
    await expect(committed(page)).not.toHaveText("#258CF4")
    await seeCommittedIsLive(page)
  })

  test("a slider drag commits when it ends", async ({ page }) => {
    await I.pressChannelSliderAt({ channel: "hue", at: 0.5 })
    await I.moveChannelSliderPointerTo({ channel: "hue", at: 0.25 })
    await expect(live(page)).toHaveText("#8CF425")
    await expect(committed(page)).toHaveText("#258CF4")

    await I.releasePointer()
    await expect(committed(page)).toHaveText("#8CF425")
  })

  test("each key press commits", async ({ page }) => {
    await I.focusChannelSliderThumb("hue")
    await I.pressKey("ArrowRight")
    await expect(committed(page)).toHaveText("#2589F4")

    await I.focusAreaThumb()
    await I.pressKey("ArrowLeft")
    await expect(committed(page)).not.toHaveText("#2589F4")
    await seeCommittedIsLive(page)
  })

  test("the thumbs are described with readable values", async () => {
    await I.seeChannelSliderThumbValueText("hue", "210°, vibrant cyan blue")
    await I.seeAreaThumbValueText("Saturation 90%, Lightness 55%, vibrant cyan blue")
  })

  test("page keys move the area's y channel, and Home and End its x channel", async () => {
    await I.focusAreaThumb()
    await I.pressKey("PageUp")
    await I.seeAreaThumbValueText("Saturation 90%, Lightness 65%, light cyan blue")

    await I.pressKey("Home")
    await I.seeAreaThumbValueText("Saturation 80%, Lightness 65%, light cyan blue")

    await I.pressKey("End")
    await I.seeAreaThumbValueText("Saturation 90%, Lightness 65%, light cyan blue")
  })
})
