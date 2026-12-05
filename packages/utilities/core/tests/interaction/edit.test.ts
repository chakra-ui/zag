import { describe, expect, test } from "vitest"
import { createBoxEdit, stepBox } from "../../src/interaction"

const box = { x: 100, y: 100, width: 200, height: 100 }
const boundary = { x: 0, y: 0, width: 800, height: 600 }

describe("createBoxEdit", () => {
  test("a move keeps where the pointer grabbed the box", () => {
    const edit = createBoxEdit({ type: "move", box, point: { x: 150, y: 120 } })
    expect(edit.update({ x: 170, y: 150 })).toEqual({ x: 120, y: 130, width: 200, height: 100 })
  })

  test("each update starts from the original box, not the last one", () => {
    const edit = createBoxEdit({ type: "move", box, point: { x: 0, y: 0 } })
    edit.update({ x: 50, y: 50 })
    expect(edit.update({ x: 10, y: 0 })).toEqual({ x: 110, y: 100, width: 200, height: 100 })
  })

  test("a move stays inside the boundary and on the grid", () => {
    const edit = createBoxEdit({ type: "move", box, point: { x: 0, y: 0 } })
    expect(edit.update({ x: 1000, y: 3 }, { boundary, gridSize: 8 })).toEqual({
      x: 600,
      y: 104,
      width: 200,
      height: 100,
    })
  })

  test("a resize moves the handle's edges by the pointer's travel", () => {
    const edit = createBoxEdit({ type: "resize", box, handle: "se", point: { x: 300, y: 200 } })
    expect(edit.update({ x: 340, y: 230 })).toEqual({ x: 100, y: 100, width: 240, height: 130 })
  })

  test("a resize keeps to the size limits", () => {
    const edit = createBoxEdit({ type: "resize", box, handle: "nw", point: { x: 100, y: 100 } })
    const rules = { minSize: { width: 150, height: 80 } }
    expect(edit.update({ x: 400, y: 400 }, rules)).toEqual({ x: 150, y: 120, width: 150, height: 80 })
  })

  test("the edit keeps the starting box to restore on cancel", () => {
    const edit = createBoxEdit({ type: "resize", box, handle: "e", point: { x: 0, y: 0 } })
    edit.update({ x: 50, y: 0 })
    expect(edit.box).toBe(box)
  })
})

describe("stepBox", () => {
  test("an arrow moves the box by the step", () => {
    expect(stepBox(box, { type: "move", key: "ArrowRight", step: 10 })).toEqual({
      x: 110,
      y: 100,
      width: 200,
      height: 100,
    })
  })

  test("an arrow on a resize handle moves only its edges", () => {
    const next = stepBox(box, { type: "resize", key: "ArrowLeft", step: 10, handle: "w" })
    expect(next).toEqual({ x: 90, y: 100, width: 210, height: 100 })
  })

  test("Home shrinks to the smallest size", () => {
    const rules = { minSize: { width: 50, height: 40 } }
    const next = stepBox(box, { type: "resize", key: "Home", step: 10, handle: "se" }, rules)
    expect(next).toEqual({ x: 100, y: 100, width: 50, height: 40 })
  })

  test("End grows to the largest size", () => {
    const rules = { maxSize: { width: 300, height: 250 } }
    const next = stepBox(box, { type: "resize", key: "End", step: 10, handle: "se" }, rules)
    expect(next).toEqual({ x: 100, y: 100, width: 300, height: 250 })
  })

  test("End stops at the boundary when there's no maximum", () => {
    const next = stepBox(box, { type: "resize", key: "End", step: 10, handle: "se" }, { boundary })
    expect(next).toEqual({ x: 100, y: 100, width: 700, height: 500 })
  })

  test("End leaves the box alone with no maximum and no boundary", () => {
    expect(stepBox(box, { type: "resize", key: "End", step: 10, handle: "se" })).toBe(box)
  })

  test("Home and End don't move the box", () => {
    expect(stepBox(box, { type: "move", key: "Home", step: 10 })).toEqual(box)
  })
})
