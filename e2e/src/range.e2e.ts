import type { Locator } from "@playwright/test"
import { expect, test, type Page } from "../_test"
import { a11y } from "../_utils"

// The range utility has no anatomy, so these find the example's own markup
const item = (page: Page, id: string) => page.locator(`[data-id='${id}']`)
const edgeHandle = (page: Page, id: string, edge: "start" | "end") => item(page, id).locator(`[data-edge='${edge}']`)
const track = (page: Page, id: string) => page.locator(`[data-track='${id}']`)

/** The x of a value on a track that shows `min` to `max` */
async function xAt(page: Page, trackId: string, value: number, min: number, max: number) {
  const box = await track(page, trackId).boundingBox()
  return box!.x + ((value - min) / (max - min)) * box!.width
}

async function drag(page: Page, from: { x: number; y: number }, to: { x: number; y: number }) {
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(to.x, to.y, { steps: 10 })
  await page.mouse.up()
}

async function center(locator: Locator) {
  const box = await locator.boundingBox()
  return { x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 }
}

const seeList = (page: Page, testId: "bookings" | "clips", text: string) =>
  expect(page.getByTestId(testId)).toContainText(text)

const seeNoTextSelected = (page: Page) =>
  expect.poll(() => page.evaluate(() => window.getSelection()?.toString())).toBe("")

// the booking board shows 9:00 to 18:00, in minutes from midnight
const DAY = [9 * 60, 18 * 60] as const

test.describe("range / booking", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/range/booking")
  })

  test("should have no accessibility violations", async ({ page }) => {
    await a11y(page)
  })

  test("[pointer] dragging on an empty stretch books the slots it covers", async ({ page, ui }) => {
    // pressed inside 13:00, released inside 14:15, so both quarter hours are in
    const lyra = await center(track(page, "Lyra"))
    const from = await xAt(page, "Lyra", 13 * 60 + 5, ...DAY)
    const to = await xAt(page, "Lyra", 14 * 60 + 20, ...DAY)

    await drag(page, { x: from, y: lyra.y }, { x: to, y: lyra.y })

    await seeList(page, "bookings", "New booking: Lyra, 13:00–14:30")
    await seeNoTextSelected(page)
    await expect(ui.liveRegion()).toContainText("Added New booking, Lyra, 13:00 to 14:30")
  })

  test("[pointer] clicking an empty stretch books an hour from the slot clicked", async ({ page }) => {
    const lyra = await center(track(page, "Lyra"))
    await page.mouse.click(await xAt(page, "Lyra", 15 * 60 + 20, ...DAY), lyra.y)

    await seeList(page, "bookings", "New booking: Lyra, 15:15–16:15")
  })

  test("[pointer] clicking a booking focuses it without moving it", async ({ page }) => {
    await item(page, "planning").click()

    await expect(item(page, "planning")).toBeFocused()
    await seeList(page, "bookings", "Planning: Vega, 13:00–15:00")
  })

  test("[pointer] Escape puts a dragged booking back", async ({ page, ui }) => {
    const from = await center(item(page, "planning"))
    await page.mouse.move(from.x, from.y)
    await page.mouse.down()
    await page.mouse.move(from.x + 120, from.y, { steps: 6 })
    await page.keyboard.press("Escape")
    await page.mouse.up()

    await seeList(page, "bookings", "Planning: Vega, 13:00–15:00")
    await expect(ui.liveRegion()).toContainText("Planning put back")
  })

  test("[pointer] a booking dragged past the last room lands in it", async ({ page }) => {
    const from = await center(item(page, "interview"))
    const board = await page.getByTestId("board").boundingBox()

    await drag(page, from, { x: from.x, y: board!.y + board!.height + 60 })

    await seeList(page, "bookings", "Interview: Vega, 10:00–11:00")
  })

  test("[pointer] a move onto another booking is rejected", async ({ page }) => {
    const from = await center(item(page, "interview"))
    const orion = await center(track(page, "Orion"))
    const to = await xAt(page, "Orion", 11 * 60 + 30, ...DAY)

    await page.mouse.move(from.x, from.y)
    await page.mouse.down()
    await page.mouse.move(to, orion.y, { steps: 10 })
    await expect(item(page, "interview")).toHaveAttribute("data-invalid")
    await page.mouse.up()

    await seeList(page, "bookings", "Interview: Lyra, 10:00–11:00")
  })

  test("[pointer] a booking moves to a free stretch of another room", async ({ page }) => {
    const from = await center(item(page, "interview"))
    const vega = await center(track(page, "Vega"))

    await drag(page, from, { x: from.x, y: vega.y })

    await seeList(page, "bookings", "Interview: Vega, 10:00–11:00")
  })

  test("[pointer] dragging an edge resizes the booking, snapped to quarter hours", async ({ page }) => {
    // the edge keeps its distance from where the handle was grabbed, so drag by 80 minutes
    const handle = await center(edgeHandle(page, "planning", "end"))
    const by = (await xAt(page, "Vega", DAY[0] + 80, ...DAY)) - (await xAt(page, "Vega", DAY[0], ...DAY))

    await drag(page, handle, { x: handle.x + by, y: handle.y })

    await seeList(page, "bookings", "Planning: Vega, 13:00–16:15")
  })

  test("[pointer] a booking can't run into a room's closed hours", async ({ page, ui }) => {
    // Vega closes 12:00 to 13:00; clicking at 11:30 would book until 12:30
    const vega = await center(track(page, "Vega"))
    await page.mouse.click(await xAt(page, "Vega", 11 * 60 + 30, ...DAY), vega.y)

    await expect(page.getByTestId("bookings")).not.toContainText("New booking")
    await expect(ui.liveRegion()).toContainText("Vega is closed then")
  })

  test("[keyboard] arrows move a booking, Shift resizes it, Delete removes it", async ({ page, ui }) => {
    await item(page, "planning").focus()
    await page.keyboard.press("ArrowRight")
    await seeList(page, "bookings", "Planning: Vega, 13:15–15:15")

    await page.keyboard.press("Shift+ArrowLeft")
    await page.keyboard.press("Shift+ArrowLeft")
    await seeList(page, "bookings", "Planning: Vega, 13:15–14:45")

    await page.keyboard.press("Delete")
    await expect(page.getByTestId("bookings")).not.toContainText("Planning")
    await expect(ui.liveRegion()).toContainText("Deleted Planning")
  })

  test("[keyboard] a move into a booked room is refused and said why", async ({ page, ui }) => {
    // 9:45 to 10:15 runs into the 10:00 interview in Lyra
    await item(page, "standup").focus()
    await page.keyboard.press("ArrowRight")
    await page.keyboard.press("ArrowDown")

    await seeList(page, "bookings", "Standup: Orion, 9:45–10:15")
    await expect(ui.liveRegion()).toContainText("Standup put back: Lyra is booked then")
  })

  test("[keyboard] arrows with a modifier, and Shift with Up or Down, do nothing", async ({ page }) => {
    await item(page, "planning").focus()
    await page.keyboard.press("Control+ArrowRight")
    await page.keyboard.press("Meta+ArrowRight")
    await page.keyboard.press("Shift+ArrowUp")

    await seeList(page, "bookings", "Planning: Vega, 13:00–15:00")
  })
})

test.describe("range / video editor", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/range/video-editor")
  })

  test("[pointer] a clip stops at its neighbour instead of covering it", async ({ page }) => {
    const from = await center(item(page, "outro"))
    const to = await xAt(page, "v1", 22, 0, 60)

    await drag(page, from, { x: to, y: from.y })

    await seeList(page, "clips", "Outro: V1, 0:26:00–0:34:00")
  })

  test("[pointer] a trimmed edge sticks to the playhead", async ({ page }) => {
    // the playhead is at 10s; drag the 14s edge to a little past it
    const handle = await center(edgeHandle(page, "broll", "start"))
    const by = (await xAt(page, "v2", 10.15, 0, 60)) - (await xAt(page, "v2", 14, 0, 60))

    await drag(page, handle, { x: handle.x + by, y: handle.y })

    await seeList(page, "clips", "B-roll: V2, 0:10:00–0:20:00")
  })

  test("[pointer] a guide line shows where a dragged edge sticks", async ({ page }) => {
    const handle = await center(edgeHandle(page, "broll", "start"))
    const by = (await xAt(page, "v2", 10.15, 0, 60)) - (await xAt(page, "v2", 14, 0, 60))

    await page.mouse.move(handle.x, handle.y)
    await page.mouse.down()
    await page.mouse.move(handle.x + by, handle.y, { steps: 8 })
    await expect(page.getByTestId("guide")).toBeVisible()
    await page.mouse.up()
    await expect(page.getByTestId("guide")).toHaveCount(0)
  })

  test("[pointer] with Ripple on, trimming an end shifts every later clip on the track", async ({ page }) => {
    await page.getByLabel("Ripple").check()
    const handle = await center(edgeHandle(page, "intro", "end"))
    const by = (await xAt(page, "v1", 10, 0, 60)) - (await xAt(page, "v1", 8, 0, 60))

    await drag(page, handle, { x: handle.x + by, y: handle.y })

    await seeList(page, "clips", "Intro: V1, 0:00:00–0:10:00")
    await seeList(page, "clips", "Interview: V1, 0:10:00–0:28:00")
    // the outro moves too, past the gap, while the music on A1 stays
    await seeList(page, "clips", "Outro: V1, 0:34:00–0:42:00")
    await seeList(page, "clips", "Music: A1, 0:00:00–0:36:00")
  })

  test("[pointer] with Ripple on, a shorter clip pulls the later ones earlier", async ({ page }) => {
    await page.getByLabel("Ripple").check()
    const handle = await center(edgeHandle(page, "intro", "end"))
    const by = (await xAt(page, "v1", 6, 0, 60)) - (await xAt(page, "v1", 8, 0, 60))

    await drag(page, handle, { x: handle.x + by, y: handle.y })

    await seeList(page, "clips", "Intro: V1, 0:00:00–0:06:00")
    await seeList(page, "clips", "Interview: V1, 0:06:00–0:24:00")
    await seeList(page, "clips", "Outro: V1, 0:30:00–0:38:00")
  })

  test("the ruler labels thin out as the view zooms out", async ({ page }) => {
    const labels = page.getByTestId("ruler").locator("span")
    await page.getByRole("button", { name: "Zoom in" }).click()
    const zoomedIn = await labels.count()
    await page.getByRole("button", { name: "Zoom out" }).click()

    // the full minute needs fewer labels per second than half of it
    const ticks = await labels.allInnerTexts()
    expect(zoomedIn).toBeGreaterThan(1)
    expect(ticks[0]).toBe("0:00")
    expect(ticks.at(-1)).toBe("1:00")
  })

  test("[keyboard] arrows nudge a clip a frame", async ({ page }) => {
    await item(page, "broll").focus()
    await page.keyboard.press("ArrowRight")
    await page.keyboard.press("ArrowRight")
    await page.keyboard.press("ArrowRight")

    await seeList(page, "clips", "B-roll: V2, 0:14:03–0:20:03")
  })

  test("[keyboard] Alt with an arrow moves a clip exactly a second", async ({ page }) => {
    await item(page, "broll").focus()
    await page.keyboard.press("ArrowRight")
    await page.keyboard.press("Alt+ArrowRight")

    await seeList(page, "clips", "B-roll: V2, 0:15:01–0:21:01")
  })
})
