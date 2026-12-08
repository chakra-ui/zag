import type { Locator, Page } from "@playwright/test"
import type { SchedulerModel } from "@zag-js/testing/playwright"

// Mid-gesture pointer helpers: the model's drags always release, these leave the button down

async function grabPoint(I: SchedulerModel, id: string) {
  const box = await I.grabEventBox(id)
  if (!box) throw new Error(`event ${id} not found`)
  const point = await I.grabPoint(id)
  return { x: box.x + point.x, y: box.y + point.y }
}

/** Presses an event and moves it by `offset`, leaving the button down */
export async function holdEvent(page: Page, I: SchedulerModel, id: string, offset: { x: number; y: number }) {
  const { x, y } = await grabPoint(I, id)
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + offset.x, y + offset.y, { steps: 10 })
}

/** Presses an event and moves it over the center of `target`, leaving the button down */
export async function holdEventOver(page: Page, I: SchedulerModel, id: string, target: Locator) {
  const { x, y } = await grabPoint(I, id)
  const box = await target.boundingBox()
  if (!box) throw new Error("drop target not found")
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 10 })
}
