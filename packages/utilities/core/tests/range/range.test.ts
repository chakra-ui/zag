import { describe, expect, test } from "vitest"
import {
  createRangeEdit,
  createRangeScale,
  drawRange,
  isRangeFree,
  moveRange,
  resizeRange,
  snapRangeValue,
  stackRanges,
  stepRange,
} from "../../src/range"

const day = { min: 9 * 60, max: 17 * 60, step: 30 }

describe("snapRangeValue", () => {
  test("snaps to the step grid counted from min", () => {
    expect(snapRangeValue(9 * 60 + 14, day)).toBe(9 * 60)
    expect(snapRangeValue(9 * 60 + 16, day)).toBe(9 * 60 + 30)
    expect(snapRangeValue(7, { min: 5, step: 10 })).toBe(5)
  })

  test("leaves values alone without a step", () => {
    expect(snapRangeValue(12.3, {})).toBe(12.3)
  })

  test("a nearby target wins over the grid", () => {
    expect(snapRangeValue(103, { step: 10, snapTargets: [104], snapDistance: 2 })).toBe(104)
    expect(snapRangeValue(100, { step: 10, snapTargets: [104], snapDistance: 2 })).toBe(100)
  })
})

describe("moveRange", () => {
  const meeting = { start: 600, end: 660 }

  test("keeps the size and snaps the start", () => {
    expect(moveRange(meeting, 712, day)).toEqual({ start: 720, end: 780, valid: true })
  })

  test("stays within the bounds", () => {
    expect(moveRange(meeting, 2000, day)).toEqual({ start: 960, end: 1020, valid: true })
    expect(moveRange(meeting, 0, day)).toEqual({ start: 540, end: 600, valid: true })
  })

  test("either edge sticks to a target", () => {
    const rules = { snapTargets: [500], snapDistance: 5 }
    expect(moveRange({ start: 0, end: 100 }, 397, rules).start).toBe(400)
    expect(moveRange({ start: 0, end: 100 }, 502, rules).start).toBe(500)
  })

  test("reject reports an overlap as invalid", () => {
    const others = [{ start: 720, end: 780 }]
    expect(moveRange(meeting, 700, { ...day, overlap: "reject", others })).toEqual({
      start: 690,
      end: 750,
      valid: false,
    })
  })

  test("clamp stops at the neighbour", () => {
    const others = [{ start: 720, end: 780 }]
    expect(moveRange(meeting, 700, { ...day, overlap: "clamp", others })).toEqual({ start: 660, end: 720, valid: true })
  })

  test("clamp lets a range land past a neighbour where it's free", () => {
    const others = [{ start: 720, end: 780 }]
    expect(moveRange(meeting, 800, { ...day, overlap: "clamp", others })).toEqual({ start: 810, end: 870, valid: true })
  })
})

describe("resizeRange", () => {
  const meeting = { start: 600, end: 660 }

  test("moves one edge to the snapped value", () => {
    expect(resizeRange(meeting, "end", 721, day)).toEqual({ start: 600, end: 720, valid: true })
    expect(resizeRange(meeting, "start", 541, day)).toEqual({ start: 540, end: 660, valid: true })
  })

  test("never passes the other edge, keeping the minimum size", () => {
    expect(resizeRange(meeting, "end", 400, day)).toEqual({ start: 600, end: 630, valid: true })
    expect(resizeRange(meeting, "start", 900, day)).toEqual({ start: 630, end: 660, valid: true })
  })

  test("respects maxSize and the bounds", () => {
    expect(resizeRange(meeting, "end", 900, { ...day, maxSize: 120 })).toEqual({ start: 600, end: 720, valid: true })
    expect(resizeRange(meeting, "end", 5000, day)).toEqual({ start: 600, end: 1020, valid: true })
  })

  test("clamp stops the edge at the neighbour", () => {
    const others = [{ start: 690, end: 720 }]
    expect(resizeRange(meeting, "end", 780, { ...day, overlap: "clamp", others })).toEqual({
      start: 600,
      end: 690,
      valid: true,
    })
  })
})

describe("drawRange", () => {
  test("paints from the pressed slot through the slot under the pointer", () => {
    // pressed at 10:10, so the 10:00 slot is in; the pointer at 11:40 takes the 11:30 slot
    expect(drawRange(610, 700, day)).toEqual({ start: 600, end: 720, valid: true })
  })

  test("drawing backward keeps the pressed slot", () => {
    expect(drawRange(610, 500, day)).toEqual({ start: 540, end: 630, valid: true })
  })

  test("a click draws one size, or one step", () => {
    expect(drawRange(605, 605, { ...day, size: 60 })).toEqual({ start: 600, end: 660, valid: true })
    expect(drawRange(600, 600, day)).toEqual({ start: 600, end: 630, valid: true })
  })

  test("a click near the end stays inside the bounds", () => {
    expect(drawRange(1020, 1020, { ...day, size: 60 })).toEqual({ start: 960, end: 1020, valid: true })
  })
})

describe("isRangeFree", () => {
  test("touching ends don't overlap", () => {
    expect(isRangeFree([{ start: 0, end: 10 }], { start: 10, end: 20 })).toBe(true)
    expect(isRangeFree([{ start: 0, end: 10 }], { start: 9, end: 20 })).toBe(false)
  })
})

describe("stackRanges", () => {
  test("overlapping ranges share their group's lanes", () => {
    const lanes = stackRanges([
      { id: "a", start: 0, end: 60 },
      { id: "b", start: 30, end: 90 },
      { id: "c", start: 60, end: 120 },
      { id: "d", start: 200, end: 260 },
    ])
    expect(Object.fromEntries(lanes)).toEqual({
      a: { lane: 0, lanes: 2 },
      b: { lane: 1, lanes: 2 },
      c: { lane: 0, lanes: 2 },
      d: { lane: 0, lanes: 1 },
    })
  })

  test("stacks each track on its own", () => {
    const lanes = stackRanges([
      { id: "a", track: "room-1", start: 0, end: 60 },
      { id: "b", track: "room-2", start: 0, end: 60 },
    ])
    expect(lanes.get("a")).toEqual({ lane: 0, lanes: 1 })
    expect(lanes.get("b")).toEqual({ lane: 0, lanes: 1 })
  })

  test("handles thousands of ranges quickly", () => {
    const ranges = Array.from({ length: 10_000 }, (_, i) => ({ id: `${i}`, start: i * 10, end: i * 10 + 25 }))
    const t = performance.now()
    const lanes = stackRanges(ranges)
    expect(performance.now() - t).toBeLessThan(100)
    expect(lanes.get("5")).toEqual({ lane: 2, lanes: 3 })
  })
})

describe("createRangeScale", () => {
  const rect = { left: 100, top: 50, width: 500, height: 200 }

  test("reads the value under a pointer along either axis", () => {
    expect(createRangeScale({ min: 100, max: 200, rect }).valueAt({ x: 350, y: 0 })).toBe(150)
    expect(createRangeScale({ min: 0, max: 60, rect, orientation: "vertical" }).valueAt({ x: 0, y: 100 })).toBe(15)
  })

  test("right-to-left reads a horizontal track from its right edge", () => {
    expect(createRangeScale({ min: 0, max: 100, rect, dir: "rtl" }).valueAt({ x: 500, y: 0 })).toBe(20)
  })

  test("places a range as fractions, cut to the track", () => {
    const scale = createRangeScale({ min: 100, max: 200 })
    expect(scale.getPlacement({ start: 125, end: 150 })).toEqual({ offset: 0.25, size: 0.25 })
    expect(scale.getPlacement({ start: 50, end: 150 })).toEqual({ offset: 0, size: 0.5 })
    expect(scale.getPlacement({ start: 300, end: 400 })).toBeNull()
  })
})

describe("createRangeEdit", () => {
  const meeting = { start: 600, end: 660 }

  test("a move keeps where the range was grabbed", () => {
    const gesture = createRangeEdit({ type: "move", range: meeting, value: 620 })
    expect(gesture.update(680, day)).toEqual({ start: 660, end: 720, valid: true })
  })

  test("a resize keeps the edge's distance from the pointer", () => {
    const gesture = createRangeEdit({ type: "resize-end", range: meeting, value: 655 })
    expect(gesture.update(715, day)).toEqual({ start: 600, end: 720, valid: true })
  })

  test("a draw runs from the press", () => {
    const gesture = createRangeEdit({ type: "draw", value: 600 })
    expect(gesture.update(700, day)).toEqual({ start: 600, end: 720, valid: true })
  })
})

describe("stepRange", () => {
  const meeting = { start: 600, end: 660 }

  test("moves or resizes by one step", () => {
    expect(stepRange(meeting, { type: "move", direction: 1 }, day)).toEqual({ start: 630, end: 690, valid: true })
    expect(stepRange(meeting, { type: "resize", direction: -1 }, day)).toEqual({ start: 600, end: 630, valid: true })
    expect(stepRange(meeting, { type: "resize", edge: "start", direction: -1 }, day)).toEqual({
      start: 570,
      end: 660,
      valid: true,
    })
  })

  test("a resize step never passes the other edge", () => {
    expect(stepRange({ start: 600, end: 630 }, { type: "resize", direction: -1 }, day)).toEqual({
      start: 600,
      end: 630,
      valid: true,
    })
  })
})
