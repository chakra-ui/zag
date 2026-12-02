import { describe, expect, test } from "vitest"
import {
  applyRangeEdit,
  checkRangeChanges,
  rippleRange,
  createRangeEdit,
  createRangeScale,
  drawRange,
  getNearestTrack,
  getRangeTicks,
  isRangeFree,
  moveRange,
  moveRanges,
  resizeRange,
  snapRangeValue,
  stackRanges,
  stepRange,
} from "../../src/range"

const day = { min: 9 * 60, max: 17 * 60, step: 30, minSize: 30 }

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
    expect(moveRange(meeting, 712, day)).toMatchObject({ range: { start: 720, end: 780 }, valid: true })
  })

  test("stays within the bounds", () => {
    expect(moveRange(meeting, 2000, day)).toMatchObject({ range: { start: 960, end: 1020 }, valid: true })
    expect(moveRange(meeting, 0, day)).toMatchObject({ range: { start: 540, end: 600 }, valid: true })
  })

  test("either edge sticks to a target", () => {
    const rules = { snapTargets: [500], snapDistance: 5 }
    expect(moveRange({ start: 0, end: 100 }, 397, rules).range.start).toBe(400)
    expect(moveRange({ start: 0, end: 100 }, 502, rules).range.start).toBe(500)
  })

  test("reject reports an overlap as invalid", () => {
    const others = [{ start: 720, end: 780 }]
    expect(moveRange(meeting, 700, { ...day, overlap: "reject", others })).toMatchObject({
      range: { start: 690, end: 750 },
      valid: false,
      reason: "overlap",
    })
  })

  test("clamp stops at the neighbour", () => {
    const others = [{ start: 720, end: 780 }]
    expect(moveRange(meeting, 700, { ...day, overlap: "clamp", others })).toMatchObject({
      range: { start: 660, end: 720 },
      valid: true,
    })
  })

  test("clamp lets a range land past a neighbour where it's free", () => {
    const others = [{ start: 720, end: 780 }]
    expect(moveRange(meeting, 800, { ...day, overlap: "clamp", others })).toMatchObject({
      range: { start: 810, end: 870 },
      valid: true,
    })
  })
})

describe("resizeRange", () => {
  const meeting = { start: 600, end: 660 }

  test("moves one edge to the snapped value", () => {
    expect(resizeRange(meeting, "end", 721, day)).toMatchObject({ range: { start: 600, end: 720 }, valid: true })
    expect(resizeRange(meeting, "start", 541, day)).toMatchObject({ range: { start: 540, end: 660 }, valid: true })
  })

  test("never passes the other edge, keeping the minimum size", () => {
    expect(resizeRange(meeting, "end", 400, day)).toMatchObject({ range: { start: 600, end: 630 }, valid: true })
    expect(resizeRange(meeting, "start", 900, day)).toMatchObject({ range: { start: 630, end: 660 }, valid: true })
  })

  test("respects maxSize and the bounds", () => {
    expect(resizeRange(meeting, "end", 900, { ...day, maxSize: 120 })).toMatchObject({
      range: { start: 600, end: 720 },
      valid: true,
    })
    expect(resizeRange(meeting, "end", 5000, day)).toMatchObject({ range: { start: 600, end: 1020 }, valid: true })
  })

  test("clamp stops the edge at the neighbour", () => {
    const others = [{ start: 690, end: 720 }]
    expect(resizeRange(meeting, "end", 780, { ...day, overlap: "clamp", others })).toMatchObject({
      range: { start: 600, end: 690 },
      valid: true,
    })
  })
})

describe("drawRange", () => {
  test("paints from the pressed slot through the slot under the pointer", () => {
    // pressed at 10:10, so the 10:00 slot is in; the pointer at 11:40 takes the 11:30 slot
    expect(drawRange(610, 700, day)).toMatchObject({ range: { start: 600, end: 720 }, valid: true })
  })

  test("drawing backward keeps the pressed slot", () => {
    expect(drawRange(610, 500, day)).toMatchObject({ range: { start: 540, end: 630 }, valid: true })
  })

  test("a click draws one size, or one step", () => {
    expect(drawRange(605, 605, { ...day, size: 60 })).toMatchObject({ range: { start: 600, end: 660 }, valid: true })
    expect(drawRange(600, 600, day)).toMatchObject({ range: { start: 600, end: 630 }, valid: true })
  })

  test("a click near the end stays inside the bounds", () => {
    expect(drawRange(1020, 1020, { ...day, size: 60 })).toMatchObject({ range: { start: 960, end: 1020 }, valid: true })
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
    expect(gesture.update(680, day)).toMatchObject({ range: { start: 660, end: 720 }, valid: true })
  })

  test("a resize keeps the edge's distance from the pointer", () => {
    const gesture = createRangeEdit({ type: "resize", edge: "end", range: meeting, value: 655 })
    expect(gesture.update(715, day)).toMatchObject({ range: { start: 600, end: 720 }, valid: true })
  })

  test("a draw runs from the press", () => {
    const gesture = createRangeEdit({ type: "draw", value: 600 })
    expect(gesture.update(700, day)).toMatchObject({ range: { start: 600, end: 720 }, valid: true })
  })
})

describe("stepRange", () => {
  const meeting = { start: 600, end: 660 }

  test("moves or resizes by one step", () => {
    expect(stepRange(meeting, { type: "move", direction: 1 }, day)).toMatchObject({
      range: { start: 630, end: 690 },
      valid: true,
    })
    expect(stepRange(meeting, { type: "resize", direction: -1 }, day)).toMatchObject({
      range: { start: 600, end: 630 },
      valid: true,
    })
    expect(stepRange(meeting, { type: "resize", edge: "start", direction: -1 }, day)).toMatchObject({
      range: { start: 570, end: 660 },
      valid: true,
    })
  })

  test("a resize step never passes the other edge", () => {
    expect(stepRange({ start: 600, end: 630 }, { type: "resize", direction: -1 }, day)).toMatchObject({
      range: { start: 600, end: 630 },
      valid: true,
    })
  })
})

describe("snappedTo", () => {
  test("reports the target an edge stuck to", () => {
    const rules = { snapTargets: [500], snapDistance: 5 }
    expect(moveRange({ start: 0, end: 100 }, 397, rules).snappedTo).toBe(500)
    expect(resizeRange({ start: 0, end: 100 }, "end", 498, rules).snappedTo).toBe(500)
    expect(moveRange({ start: 0, end: 100 }, 300, rules).snappedTo).toBeUndefined()
  })
})

describe("allowed", () => {
  // open 9:00 to 12:00 and 13:00 to 17:00, closed for lunch
  const hours = {
    ...day,
    allowed: [
      { start: 540, end: 720 },
      { start: 780, end: 1020 },
    ],
  }

  test("a range across a closed stretch is invalid, even when overlaps are allowed", () => {
    expect(moveRange({ start: 600, end: 660 }, 690, hours).valid).toBe(false)
    expect(moveRange({ start: 600, end: 660 }, 780, hours).valid).toBe(true)
  })

  test("clamp stops at the edge of the open stretch", () => {
    expect(resizeRange({ start: 600, end: 660 }, "end", 800, { ...hours, overlap: "clamp" })).toMatchObject({
      range: { start: 600, end: 720 },
      valid: true,
    })
  })
})

describe("validate", () => {
  test("a range the check rejects is invalid", () => {
    const rules = { ...day, validate: (range: { start: number; end: number }) => range.end - range.start <= 90 }
    expect(resizeRange({ start: 600, end: 660 }, "end", 690, rules).valid).toBe(true)
    expect(resizeRange({ start: 600, end: 660 }, "end", 720, rules).valid).toBe(false)
  })
})

describe("push", () => {
  const others = [
    { start: 660, end: 720 },
    { start: 720, end: 780 },
    { start: 900, end: 960 },
  ]
  const afters = (result: { changes: { after: unknown }[] }) => result.changes.slice(1).map((change) => change.after)

  test("a move pushes the ranges ahead of it, each against the last", () => {
    const result = moveRange({ start: 600, end: 660 }, 630, { ...day, overlap: "push", others })
    expect(result).toMatchObject({ range: { start: 630, end: 690 }, valid: true })
    expect(afters(result)).toEqual([
      { start: 690, end: 750 },
      { start: 750, end: 810 },
    ])
  })

  test("a push past the bounds is invalid", () => {
    const result = resizeRange({ start: 600, end: 660 }, "end", 1000, {
      ...day,
      overlap: "push",
      others: [{ start: 900, end: 1000 }],
    })
    expect(result).toMatchObject({ valid: false, reason: "bounds" })
  })

  test("a backward move pushes the ranges behind it", () => {
    const result = moveRange({ start: 780, end: 840 }, 750, { ...day, overlap: "push", others })
    expect(afters(result)).toEqual([
      { start: 690, end: 750 },
      { start: 630, end: 690 },
    ])
  })

  test("each change keeps the range before and its other fields", () => {
    const clip = { id: "b", track: "v1", start: 660, end: 720 }
    const result = moveRange({ start: 600, end: 660 }, 630, { ...day, overlap: "push", others: [clip] })
    expect(result.changes[1]).toEqual({ before: clip, after: { id: "b", track: "v1", start: 690, end: 750 } })
  })

  test("a later range past a gap stays put", () => {
    const result = resizeRange({ start: 0, end: 8 }, "end", 10, {
      overlap: "push",
      others: [
        { start: 8, end: 26 },
        { start: 32, end: 40 },
      ],
    })
    expect(afters(result)).toEqual([{ start: 10, end: 28 }])
  })
})

describe("applyRangeEdit", () => {
  const ranges = [
    { id: "a", track: "x", start: 0, end: 10 },
    { id: "b", track: "x", start: 10, end: 20 },
  ]

  test("puts each change's after in its place, in order", () => {
    const after = { id: "b", track: "y", start: 30, end: 40 }
    expect(applyRangeEdit(ranges, [{ before: ranges[1], after }])).toEqual([ranges[0], after])
  })

  test("adds a range that isn't in the list", () => {
    const drawn = { id: "c", track: "x", start: 40, end: 50 }
    expect(applyRangeEdit(ranges, [{ after: drawn }])).toEqual([...ranges, drawn])
  })

  test("takes an edit and the ranges it pushed together, and undoes it with the befores", () => {
    const result = moveRange(ranges[0]!, 5, { overlap: "push", others: [ranges[1]!] })
    const next = applyRangeEdit(ranges, result.changes)
    expect(next).toEqual([
      { id: "a", track: "x", start: 5, end: 15 },
      { id: "b", track: "x", start: 15, end: 25 },
    ])
    const undo = result.changes.map((change) => ({ after: change.before! }))
    expect(applyRangeEdit(next, undo)).toEqual(ranges)
  })

  test("returns the same list when nothing changed", () => {
    expect(applyRangeEdit(ranges, [])).toBe(ranges)
  })
})

describe("moveRanges", () => {
  const group = [
    { id: "a", track: "1", start: 600, end: 660 },
    { id: "b", track: "2", start: 630, end: 690 },
  ]
  const trackRules = () => ({ ...day, overlap: "reject" as const })
  const starts = (result: { changes: { after: { start: number } }[] }) => result.changes.map((c) => c.after.start)

  test("moves every range by the same snapped delta", () => {
    expect(starts(moveRanges(group, 35, { trackRules }))).toEqual([630, 660])
  })

  test("the group stops together at the bounds", () => {
    const result = moveRanges(group, 1000, { trackRules })
    expect(result.changes.map((change) => change.after.end)).toEqual([990, 1020])
  })

  test("overlapping a range outside the group on its track is invalid", () => {
    const items = [...group, { id: "c", track: "1", start: 720, end: 780 }]
    expect(moveRanges(group, 90, { trackRules, items })).toMatchObject({ valid: false, reason: "overlap" })
    expect(moveRanges(group, 30, { trackRules, items }).valid).toBe(true)
  })
})

describe("getRangeTicks", () => {
  test("uses the smallest step whose labels fit", () => {
    expect(getRangeTicks({ min: 0, max: 60, size: 600, minSpacing: 100 })).toEqual([0, 10, 20, 30, 40, 50, 60])
    expect(getRangeTicks({ min: 0, max: 60, size: 300, minSpacing: 100 })).toEqual([0, 20, 40, 60])
  })

  test("chooses from the steps given", () => {
    expect(getRangeTicks({ min: 540, max: 1080, size: 900, minSpacing: 80, steps: [15, 30, 60] })).toEqual([
      540, 600, 660, 720, 780, 840, 900, 960, 1020, 1080,
    ])
  })
})

describe("getNearestTrack", () => {
  const box = (top: number) => ({ top, bottom: top + 40, left: 0, right: 500 })
  const tracks = [
    { track: "a", rect: box(0) },
    { track: "b", rect: box(40) },
  ]

  test("picks the track under the point, or the nearest", () => {
    expect(getNearestTrack(tracks, { x: 10, y: 50 })).toBe("b")
    expect(getNearestTrack(tracks, { x: 10, y: -30 })).toBe("a")
    expect(getNearestTrack(tracks, { x: 10, y: 400 })).toBe("b")
  })
})

describe("every edit checks every rule", () => {
  test("a clamp onto a track whose free stretch can't hold the range is invalid", () => {
    // the range came from another track, where 60 to 120 was free
    const result = moveRange({ start: 60, end: 120 }, 60, { overlap: "clamp", others: [{ start: 90, end: 150 }] })
    expect(result).toMatchObject({ valid: false, reason: "overlap" })
  })

  test("a clamped resize that would fall short of minSize is invalid, and shows the proposal", () => {
    const result = resizeRange({ start: 0, end: 30 }, "end", 60, {
      minSize: 30,
      overlap: "clamp",
      others: [{ start: 20, end: 90 }],
    })
    expect(result).toMatchObject({ range: { start: 0, end: 60 }, valid: false, reason: "overlap" })
  })

  test("a range bigger than the bounds is invalid", () => {
    expect(moveRange({ start: 0, end: 200 }, 0, { min: 0, max: 100 })).toMatchObject({ valid: false, reason: "bounds" })
  })

  test("an empty allowed list allows nowhere; no list allows anywhere", () => {
    expect(moveRange({ start: 0, end: 10 }, 5, { allowed: [] })).toMatchObject({ valid: false, reason: "availability" })
    expect(moveRange({ start: 0, end: 10 }, 5, {}).valid).toBe(true)
  })

  test("a range the validate check turns down says so", () => {
    expect(moveRange({ start: 0, end: 10 }, 5, { validate: () => false })).toMatchObject({ reason: "rule" })
  })

  test("minSize is 0 unless set, whatever the step", () => {
    expect(resizeRange({ start: 0, end: 30 }, "end", 0, { step: 15 }).range).toEqual({ start: 0, end: 0 })
  })

  test("the edited range keeps its other fields", () => {
    const clip = { id: "a", title: "Intro", start: 0, end: 10 }
    expect(moveRange(clip, 5).range).toEqual({ id: "a", title: "Intro", start: 5, end: 15 })
    const edit = createRangeEdit({ type: "draw", value: 0, range: { id: "new", title: "New", start: 0, end: 0 } })
    expect(edit.update(20, { step: 10 }).range).toEqual({ id: "new", title: "New", start: 0, end: 20 })
  })
})

describe("stepRange goes where it says", () => {
  test("to the next grid line, never back where it started", () => {
    const rules = { step: 10, snapTargets: [0], snapDistance: 50 }
    expect(stepRange({ start: 0, end: 10 }, { type: "move", direction: 1 }, rules).range).toEqual({
      start: 10,
      end: 20,
    })
    expect(stepRange({ start: 3, end: 13 }, { type: "move", direction: -1 }, rules).range).toEqual({
      start: 0,
      end: 10,
    })
  })

  test("by exactly `amount`, off the grid", () => {
    const result = stepRange({ start: 0, end: 10 }, { type: "move", direction: 1, amount: 1 / 30 }, { step: 1 })
    expect(result.range.start).toBeCloseTo(1 / 30)
  })
})

describe("moveRanges checks the whole group", () => {
  test("a group past the bounds is invalid", () => {
    const group = [
      { id: "a", start: 10, end: 20 },
      { id: "b", start: 30, end: 140 },
    ]
    const result = moveRanges(group, -50, { trackRules: () => ({ min: 0, max: 100 }) })
    expect(result).toMatchObject({ valid: false, reason: "bounds" })
  })

  test("the anchor sets the grid, whatever the order", () => {
    const a = { id: "a", start: 3, end: 8 }
    const b = { id: "b", start: 11, end: 15 }
    const rules = { trackRules: () => ({ step: 5 }), anchor: "b" }
    const ends = (list: (typeof a)[]) => moveRanges(list, 4, rules).changes.map((c) => c.after)
    expect(ends([a, b])).toEqual(ends([b, a]).reverse())
    expect(ends([a, b])[1]).toMatchObject({ start: 15, end: 19 })
  })

  test("an edge near a snap target sticks to it", () => {
    const group = [
      { id: "a", start: 0, end: 10 },
      { id: "b", start: 20, end: 30 },
    ]
    const result = moveRanges(group, 18, { snapTargets: [50], snapDistance: 3 })
    expect(result.changes[1]!.after).toMatchObject({ start: 40, end: 50 })
    expect(result.snappedTo).toBe(50)
  })
})

describe("edits across tracks", () => {
  // Orion is open all day; Vega closes 12:00 to 13:00
  const open = (track: string | undefined) => ({
    ...day,
    overlap: "reject" as const,
    allowed:
      track === "Vega"
        ? [
            { start: 540, end: 720 },
            { start: 780, end: 1020 },
          ]
        : undefined,
  })
  const standup = { id: "standup", track: "Orion", start: 690, end: 720 }
  const review = { id: "review", track: "Orion", start: 720, end: 750 }

  test("two bookings move to different rooms, and the whole move fails if either room is closed then", () => {
    const toRooms = (range: { id: string }) => (range.id === "standup" ? "Orion" : "Vega")
    const ok = moveRanges([standup, review], -60, { track: toRooms, trackRules: open })
    expect(ok.valid).toBe(true)
    expect(ok.changes.map((c) => c.after.track)).toEqual(["Orion", "Vega"])

    const closed = moveRanges([standup, review], 0, { track: toRooms, trackRules: open })
    expect(closed).toMatchObject({ valid: false, reason: "availability" })
    expect(closed.failed?.after).toMatchObject({ id: "review", track: "Vega" })
  })

  test("ranges moved onto one track can't land on each other", () => {
    const result = moveRanges([standup, { ...review, track: "Lyra", start: 690 }], 0, {
      track: () => "Orion",
      trackRules: open,
    })
    expect(result).toMatchObject({ valid: false, reason: "overlap" })
  })

  test("validate sees the whole edit", () => {
    const result = moveRanges([standup, review], 30, {
      trackRules: open,
      validate: (changes) => changes.every((change) => change.after.end <= 750),
    })
    expect(result).toMatchObject({ valid: false, reason: "rule" })
  })

  test("a single edit lands on the track its rules belong to", () => {
    expect(moveRange(standup, 600, { ...day, track: "Lyra" }).range).toEqual({
      ...standup,
      track: "Lyra",
      start: 600,
      end: 630,
    })
  })
})

describe("rippleRange", () => {
  const clips = [
    { id: "intro", track: "v1", start: 0, end: 8 },
    { id: "interview", track: "v1", start: 8, end: 26 },
    { id: "outro", track: "v1", start: 32, end: 40 },
    { id: "music", track: "a1", start: 30, end: 50 },
  ]

  test("a shorter clip pulls every later clip on its track earlier, keeping the gaps", () => {
    const result = moveAfters(rippleRange(clips[0]!, 6, { items: clips }))
    expect(result).toEqual([
      { id: "intro", track: "v1", start: 0, end: 6 },
      { id: "interview", track: "v1", start: 6, end: 24 },
      { id: "outro", track: "v1", start: 30, end: 38 },
    ])
  })

  test("participating tracks shift too", () => {
    const result = rippleRange(clips[0]!, 10, { items: clips, participates: () => true })
    expect(result.changes.at(-1)!.after).toEqual({ id: "music", track: "a1", start: 32, end: 52 })
  })

  test("a shift into a range that stays put is rejected", () => {
    const items = [...clips, { id: "title", track: "a1", start: 20, end: 29 }]
    const music = (item: { id: string }) => item.id !== "title"
    const result = rippleRange(clips[0]!, 6, { items, participates: music, trackRules: () => ({ overlap: "reject" }) })
    expect(result).toMatchObject({ valid: false, reason: "overlap" })
  })
})

const moveAfters = (result: { changes: { after: unknown }[] }) => result.changes.map((change) => change.after)

describe("float and NaN", () => {
  test("ranges a float error apart still touch rather than overlap", () => {
    const step = 1 / 30
    for (let frame = 1; frame < 900; frame++) {
      const neighbour = { start: 0, end: frame / 30 }
      const result = moveRange({ start: 0, end: 2 }, frame * step, { step, overlap: "reject", others: [neighbour] })
      expect(result.valid).toBe(true)
    }
  })

  test("a pointer over a track with no size makes the edit invalid", () => {
    const scale = createRangeScale({ min: 0, max: 60, rect: { left: 0, top: 0, width: 0, height: 0 } })
    const value = scale.valueAt({ x: 0, y: 0 })
    expect(value).toBeNaN()
    expect(moveRange({ start: 0, end: 5 }, value, { min: 0, max: 60 })).toMatchObject({
      valid: false,
      reason: "bounds",
    })
  })
})

describe("validate covers the whole edit", () => {
  test("a range the edit pushed must pass it too", () => {
    const rules = {
      overlap: "push" as const,
      others: [{ start: 10, end: 20 }],
      validate: (range: { end: number }) => range.end <= 20,
    }
    expect(moveRange({ start: 0, end: 10 }, 5, rules)).toMatchObject({ valid: false, reason: "rule" })
    expect(moveRange({ start: 0, end: 10 }, 0, rules).valid).toBe(true)
  })
})

describe("typed draws", () => {
  test("a draw of an item type needs the item to fill in", () => {
    interface Clip {
      id: string
      start: number
      end: number
    }
    // @ts-expect-error the result would promise a Clip's id
    createRangeEdit<Clip>({ type: "draw", value: 0 })
    const edit = createRangeEdit<Clip>({ type: "draw", value: 0, range: { id: "new", start: 0, end: 0 } })
    expect(edit.update(10).range.id).toBe("new")
    expect(createRangeEdit({ type: "draw", value: 0 }).update(10).range).toEqual({ start: 0, end: 10 })
  })
})

describe("placement and identity", () => {
  test("a templated draw lands on the track its rules belong to", () => {
    const edit = createRangeEdit({ type: "draw", value: 0, range: { id: "new", track: "A", start: 0, end: 0 } })
    const result = edit.update(10, { track: "B" })
    expect(result.range.track).toBe("B")
    expect(result.changes[0]!.after).toBe(result.range)
  })

  test("a destination must be one of the item's declared tracks", () => {
    interface Clip {
      id: string
      track: "v1" | "v2"
      start: number
      end: number
    }
    const clip: Clip = { id: "a", track: "v1", start: 0, end: 10 }
    expect(moveRange(clip, 5, { track: "v2" }).range.track).toBe("v2")
    // @ts-expect-error "a1" isn't a track a Clip can be on
    moveRange(clip, 5, { track: "a1" })
    // @ts-expect-error nor can a group move send it there
    moveRanges([clip], 5, { track: () => "a1" })
  })

  test("two changes for one range are refused, by the check and by applying", () => {
    const a = { id: "a", start: 0, end: 10 }
    const changes = [
      { before: a, after: { ...a, start: 5, end: 15 } },
      { before: a, after: { ...a, start: 7, end: 17 } },
    ]
    expect(() => checkRangeChanges(changes)).toThrow(/more than one change for "a"/)
    expect(() => applyRangeEdit([a], changes)).toThrow(/more than one change for "a"/)
  })

  test("an update can't change a range's id", () => {
    const a = { id: "a", start: 0, end: 10 }
    const changes = [{ before: a, after: { id: "b", start: 5, end: 15 } }]
    expect(() => checkRangeChanges(changes)).toThrow(/can't turn "a" into "b"/)
    expect(() => applyRangeEdit([a], changes)).toThrow(/can't turn "a" into "b"/)
  })
})

describe("undo", () => {
  test("removes what an edit added and puts back what it changed", () => {
    const clips = [{ id: "a", track: "v1", start: 10, end: 20 }]
    const edit = createRangeEdit({ type: "draw", value: 0, range: { id: "new", track: "v1", start: 0, end: 0 } })
    const result = edit.update(15, { overlap: "push", others: clips })
    const saved = applyRangeEdit(clips, result.changes as typeof result.changes & { after: (typeof clips)[0] }[])
    expect(saved).toHaveLength(2)

    const added = new Set(result.changes.filter((change) => !change.before).map((change) => change.after.id))
    const restored = result.changes.filter((change) => change.before).map((change) => ({ after: change.before! }))
    expect(
      applyRangeEdit(
        saved.filter((clip) => !added.has(clip.id)),
        restored,
      ),
    ).toEqual(clips)
  })
})
