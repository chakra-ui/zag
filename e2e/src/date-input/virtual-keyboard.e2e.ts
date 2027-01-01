import { DateInputModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"

// Virtual keyboards delete without naming the key
async function pressVirtualBackspace(page: Page) {
  const client = await page.context().newCDPSession(page)
  await client.send("Input.dispatchKeyEvent", {
    type: "rawKeyDown",
    key: "Unidentified",
    windowsVirtualKeyCode: 229,
    commands: ["deleteBackward"],
  })
  await client.detach()
}

let I: DateInputModel

test.describe("date-input / virtual keyboard", () => {
  test.beforeEach(async ({ page }) => {
    I = new DateInputModel({ page })
    await page.goto("/date-input/basic")
  })

  test("Backspace removes a digit, then moves back", async ({ page }) => {
    await I.clickSegment("month")
    await I.type("1225")
    await I.clickSegment("day")

    await pressVirtualBackspace(page)
    await I.seeSegmentText("day", "2")

    await pressVirtualBackspace(page)
    await I.seeSegmentIsPlaceholder("day")

    await pressVirtualBackspace(page)
    await I.seeSegmentIsFocused("month")
    await I.seeSegmentText("month", "12")
  })
})
