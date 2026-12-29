import { NumberInputModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"

let I: NumberInputModel

const incrementTrigger = (page: Page) => page.locator("[data-number-input-increment-trigger]")

const decrementTrigger = (page: Page) => page.locator("[data-number-input-decrement-trigger]")

// these match the delays in the machine
// the machine's spin timing: the first repeat after 400ms, then one step every 60ms
const SPIN_DELAY = 400

const SPIN_INTERVAL = 60

const FRAME = 16

async function pressDown(page: Page, trigger: "increment" | "decrement") {
  await (trigger === "increment" ? incrementTrigger(page) : decrementTrigger(page)).hover()
  await page.mouse.down()
}

async function moveOffIncrementTrigger(page: Page) {
  const box = await incrementTrigger(page).boundingBox()
  if (!box) throw new Error("No increment button found")
  await page.mouse.move(box.x + box.width / 2, box.y + box.height + 60)
}

test.describe("number input / spin", () => {
  test.beforeEach(async ({ page, ui }) => {
    I = new NumberInputModel({ page })
    await ui.installClock()
    await page.goto("/number-input/basic")
  })

  test("holding increment spins the value up", async ({ page, ui }) => {
    await I.fillInput("10")
    await ui.pauseClock()
    await pressDown(page, "increment")
    await ui.advanceTime(FRAME)
    await I.seeInputValue("11")
    await ui.advanceTime(SPIN_DELAY + SPIN_INTERVAL * 9 - FRAME)
    await ui.mouseup()
    await ui.advanceTime(FRAME)
    await I.seeInputValue("21")
  })

  test("holding decrement spins the value down", async ({ page, ui }) => {
    await I.fillInput("20")
    await ui.pauseClock()
    await pressDown(page, "decrement")
    await ui.advanceTime(FRAME)
    await I.seeInputValue("19")
    await ui.advanceTime(SPIN_DELAY + SPIN_INTERVAL * 9 - FRAME)
    await ui.mouseup()
    await ui.advanceTime(FRAME)
    await I.seeInputValue("9")
  })

  test("spinning pauses while the pointer is off the button and resumes on return", async ({ page, ui }) => {
    await I.fillInput("10")
    await ui.pauseClock()
    await pressDown(page, "increment")
    await ui.advanceTime(SPIN_DELAY + SPIN_INTERVAL * 4)

    await moveOffIncrementTrigger(page)
    await ui.advanceTime(FRAME)
    const paused = Number(await I.grabInputValue())
    await ui.advanceTime(SPIN_INTERVAL * 5)
    await I.seeInputValue(String(paused))

    await incrementTrigger(page).hover()
    await ui.advanceTime(SPIN_INTERVAL + FRAME)
    await I.seeInputValue(String(paused + 1))
    await ui.mouseup()
  })
})
