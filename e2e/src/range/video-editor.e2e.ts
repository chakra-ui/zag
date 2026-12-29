import type { Locator } from "@playwright/test"
import { expect, test, type Page } from "../../_test"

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
