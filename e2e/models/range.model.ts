import { expect } from "@playwright/test"
import { Model } from "./model"

/** Drives the range examples: a room booking board and a video timeline */
export class RangeModel extends Model {
  goto(example: "booking" | "video-editor") {
    return this.page.goto(`/range/${example}`)
  }

  item(id: string) {
    return this.page.locator(`[data-id='${id}']`)
  }

  handle(id: string, edge: "start" | "end") {
    return this.item(id).locator(`[data-edge='${edge}']`)
  }

  track(id: string) {
    return this.page.locator(`[data-track='${id}']`)
  }

  /** The x of a value on a track that shows `min` to `max` */
  async xAt(trackId: string, value: number, min: number, max: number) {
    const box = await this.track(trackId).boundingBox()
    return box!.x + ((value - min) / (max - min)) * box!.width
  }

  async drag(from: { x: number; y: number }, to: { x: number; y: number }) {
    await this.page.mouse.move(from.x, from.y)
    await this.page.mouse.down()
    await this.page.mouse.move(to.x, to.y, { steps: 10 })
    await this.page.mouse.up()
  }

  async center(locator: ReturnType<RangeModel["item"]>) {
    const box = await locator.boundingBox()
    return { x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 }
  }

  seeList(testId: "bookings" | "clips", text: string) {
    return expect(this.page.getByTestId(testId)).toContainText(text)
  }

  seeNoTextSelected() {
    return expect.poll(() => this.page.evaluate(() => window.getSelection()?.toString())).toBe("")
  }
}
