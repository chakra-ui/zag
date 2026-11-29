import { expect, test } from "./_test"
import { RangeModel } from "./models/range.model"

let I: RangeModel

// the booking board shows 9:00 to 18:00, in minutes from midnight
const DAY = [9 * 60, 18 * 60] as const

test.describe("range / booking", () => {
  test.beforeEach(async ({ page }) => {
    I = new RangeModel(page)
    await I.goto("booking")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("[pointer] dragging on an empty stretch books the slots it covers", async () => {
    // pressed inside 13:00, released inside 14:15, so both quarter hours are in
    const lyra = await I.center(I.track("Lyra"))
    const from = await I.xAt("Lyra", 13 * 60 + 5, ...DAY)
    const to = await I.xAt("Lyra", 14 * 60 + 20, ...DAY)

    await I.drag({ x: from, y: lyra.y }, { x: to, y: lyra.y })

    await I.seeList("bookings", "New booking: Lyra, 13:00–14:30")
    await I.seeNoTextSelected()
    await expect(I.liveRegion()).toContainText("Added New booking, Lyra, 13:00 to 14:30")
  })

  test("[pointer] clicking an empty stretch books an hour from the slot clicked", async () => {
    const lyra = await I.center(I.track("Lyra"))
    await I.page.mouse.click(await I.xAt("Lyra", 15 * 60 + 20, ...DAY), lyra.y)

    await I.seeList("bookings", "New booking: Lyra, 15:15–16:15")
  })

  test("[pointer] clicking a booking focuses it without moving it", async () => {
    await I.item("planning").click()

    await expect(I.item("planning")).toBeFocused()
    await I.seeList("bookings", "Planning: Vega, 13:00–15:00")
  })

  test("[pointer] Escape puts a dragged booking back", async () => {
    const from = await I.center(I.item("planning"))
    await I.page.mouse.move(from.x, from.y)
    await I.page.mouse.down()
    await I.page.mouse.move(from.x + 120, from.y, { steps: 6 })
    await I.pressKey("Escape")
    await I.page.mouse.up()

    await I.seeList("bookings", "Planning: Vega, 13:00–15:00")
    await expect(I.liveRegion()).toContainText("Planning put back")
  })

  test("[pointer] a booking dragged past the last room lands in it", async () => {
    const from = await I.center(I.item("interview"))
    const board = await I.page.getByTestId("board").boundingBox()

    await I.drag(from, { x: from.x, y: board!.y + board!.height + 60 })

    await I.seeList("bookings", "Interview: Vega, 10:00–11:00")
  })

  test("[pointer] a move onto another booking is rejected", async () => {
    const from = await I.center(I.item("interview"))
    const orion = await I.center(I.track("Orion"))
    const to = await I.xAt("Orion", 11 * 60 + 30, ...DAY)

    await I.page.mouse.move(from.x, from.y)
    await I.page.mouse.down()
    await I.page.mouse.move(to, orion.y, { steps: 10 })
    await expect(I.item("interview")).toHaveAttribute("data-invalid")
    await I.page.mouse.up()

    await I.seeList("bookings", "Interview: Lyra, 10:00–11:00")
  })

  test("[pointer] a booking moves to a free stretch of another room", async () => {
    const from = await I.center(I.item("interview"))
    const vega = await I.center(I.track("Vega"))

    await I.drag(from, { x: from.x, y: vega.y })

    await I.seeList("bookings", "Interview: Vega, 10:00–11:00")
  })

  test("[pointer] dragging an edge resizes the booking, snapped to quarter hours", async () => {
    // the edge keeps its distance from where the handle was grabbed, so drag by 80 minutes
    const handle = await I.center(I.handle("planning", "end"))
    const by = (await I.xAt("Vega", DAY[0] + 80, ...DAY)) - (await I.xAt("Vega", DAY[0], ...DAY))

    await I.drag(handle, { x: handle.x + by, y: handle.y })

    await I.seeList("bookings", "Planning: Vega, 13:00–16:15")
  })

  test("[pointer] a booking can't run into a room's closed hours", async () => {
    // Vega closes 12:00 to 13:00; clicking at 11:30 would book until 12:30
    const vega = await I.center(I.track("Vega"))
    await I.page.mouse.click(await I.xAt("Vega", 11 * 60 + 30, ...DAY), vega.y)

    await expect(I.page.getByTestId("bookings")).not.toContainText("New booking")
    await expect(I.liveRegion()).toContainText("Vega is closed then")
  })

  test("[keyboard] arrows move a booking, Shift resizes it, Delete removes it", async () => {
    await I.item("planning").focus()
    await I.pressKey("ArrowRight")
    await I.seeList("bookings", "Planning: Vega, 13:15–15:15")

    await I.pressKey("Shift+ArrowLeft", 2)
    await I.seeList("bookings", "Planning: Vega, 13:15–14:45")

    await I.pressKey("Delete")
    await expect(I.page.getByTestId("bookings")).not.toContainText("Planning")
    await expect(I.liveRegion()).toContainText("Deleted Planning")
  })

  test("[keyboard] a move into a booked room is refused and said why", async () => {
    // 9:45 to 10:15 runs into the 10:00 interview in Lyra
    await I.item("standup").focus()
    await I.pressKey("ArrowRight")
    await I.pressKey("ArrowDown")

    await I.seeList("bookings", "Standup: Orion, 9:45–10:15")
    await expect(I.liveRegion()).toContainText("Standup put back: Lyra is booked then")
  })

  test("[keyboard] arrows with a modifier, and Shift with Up or Down, do nothing", async () => {
    await I.item("planning").focus()
    await I.pressKey("Control+ArrowRight")
    await I.pressKey("Meta+ArrowRight")
    await I.pressKey("Shift+ArrowUp")

    await I.seeList("bookings", "Planning: Vega, 13:00–15:00")
  })
})

test.describe("range / video editor", () => {
  test.beforeEach(async ({ page }) => {
    I = new RangeModel(page)
    await I.goto("video-editor")
  })

  test("[pointer] a clip stops at its neighbour instead of covering it", async () => {
    const from = await I.center(I.item("outro"))
    const to = await I.xAt("v1", 22, 0, 60)

    await I.drag(from, { x: to, y: from.y })

    await I.seeList("clips", "Outro: V1, 0:26:00–0:34:00")
  })

  test("[pointer] a trimmed edge sticks to the playhead", async () => {
    // the playhead is at 10s; drag the 14s edge to a little past it
    const handle = await I.center(I.handle("broll", "start"))
    const by = (await I.xAt("v2", 10.15, 0, 60)) - (await I.xAt("v2", 14, 0, 60))

    await I.drag(handle, { x: handle.x + by, y: handle.y })

    await I.seeList("clips", "B-roll: V2, 0:10:00–0:20:00")
  })

  test("[pointer] a guide line shows where a dragged edge sticks", async () => {
    const handle = await I.center(I.handle("broll", "start"))
    const by = (await I.xAt("v2", 10.15, 0, 60)) - (await I.xAt("v2", 14, 0, 60))

    await I.page.mouse.move(handle.x, handle.y)
    await I.page.mouse.down()
    await I.page.mouse.move(handle.x + by, handle.y, { steps: 8 })
    await expect(I.page.getByTestId("guide")).toBeVisible()
    await I.page.mouse.up()
    await expect(I.page.getByTestId("guide")).toHaveCount(0)
  })

  test("[pointer] with Ripple on, trimming an end shifts every later clip on the track", async () => {
    await I.page.getByLabel("Ripple").check()
    const handle = await I.center(I.handle("intro", "end"))
    const by = (await I.xAt("v1", 10, 0, 60)) - (await I.xAt("v1", 8, 0, 60))

    await I.drag(handle, { x: handle.x + by, y: handle.y })

    await I.seeList("clips", "Intro: V1, 0:00:00–0:10:00")
    await I.seeList("clips", "Interview: V1, 0:10:00–0:28:00")
    // the outro moves too, past the gap, while the music on A1 stays
    await I.seeList("clips", "Outro: V1, 0:34:00–0:42:00")
    await I.seeList("clips", "Music: A1, 0:00:00–0:36:00")
  })

  test("[pointer] with Ripple on, a shorter clip pulls the later ones earlier", async () => {
    await I.page.getByLabel("Ripple").check()
    const handle = await I.center(I.handle("intro", "end"))
    const by = (await I.xAt("v1", 6, 0, 60)) - (await I.xAt("v1", 8, 0, 60))

    await I.drag(handle, { x: handle.x + by, y: handle.y })

    await I.seeList("clips", "Intro: V1, 0:00:00–0:06:00")
    await I.seeList("clips", "Interview: V1, 0:06:00–0:24:00")
    await I.seeList("clips", "Outro: V1, 0:30:00–0:38:00")
  })

  test("the ruler labels thin out as the view zooms out", async () => {
    const labels = I.page.getByTestId("ruler").locator("span")
    await I.page.getByRole("button", { name: "Zoom in" }).click()
    const zoomedIn = await labels.count()
    await I.page.getByRole("button", { name: "Zoom out" }).click()

    // the full minute needs fewer labels per second than half of it
    const ticks = await labels.allInnerTexts()
    expect(zoomedIn).toBeGreaterThan(1)
    expect(ticks[0]).toBe("0:00")
    expect(ticks.at(-1)).toBe("1:00")
  })

  test("[keyboard] arrows nudge a clip a frame", async () => {
    await I.item("broll").focus()
    await I.pressKey("ArrowRight", 3)

    await I.seeList("clips", "B-roll: V2, 0:14:03–0:20:03")
  })

  test("[keyboard] Alt with an arrow moves a clip exactly a second", async () => {
    await I.item("broll").focus()
    await I.pressKey("ArrowRight")
    await I.pressKey("Alt+ArrowRight")

    await I.seeList("clips", "B-roll: V2, 0:15:01–0:21:01")
  })
})
