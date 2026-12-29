import { describe, expect, test } from "vitest"
import type { DropPlacement } from "../src/dnd.types"
import {
  getSourceIndex,
  getTreeDrops,
  getTreeGap,
  getTreeSpots,
  getTreeStartSpot,
  type TreeRow,
} from "../src/utils/tree-drop"

// src (app, index), public (logo), readme
const rows: TreeRow[] = [
  { value: "src", path: ["src"] },
  { value: "app", path: ["src", "app"] },
  { value: "index", path: ["src", "index"] },
  { value: "public", path: ["public"] },
  { value: "logo", path: ["public", "logo"] },
  { value: "readme", path: ["readme"] },
]

interface DropOptions {
  drag: string[]
  over: string
  placement: "before" | "after"
  steps?: number
  placements?: DropPlacement[]
}

function drop({ drag, over, placement, steps = 0, placements = ["before", "after", "on"] }: DropOptions) {
  const dragValues = new Set(drag)
  const index = rows.findIndex((row) => row.value === over)
  const gap = getTreeGap({ rows, index, placement, dragValues })
  if (!gap) return null
  const drops = getTreeDrops({ rows, gap, sourceIndex: getSourceIndex(rows, dragValues), steps })
  return drops.find((candidate) => placements.includes(candidate.placement)) ?? null
}

describe("getTreeDrops", () => {
  test("the bottom of a folder's last row lands after it, in the folder", () => {
    expect(drop({ drag: ["app"], over: "logo", placement: "after" })).toEqual({
      target: "logo",
      placement: "after",
      indicator: { value: "logo", placement: "after", depth: 2 },
    })
  })

  test("the top of the next row lands before it, at its level", () => {
    expect(drop({ drag: ["app"], over: "readme", placement: "before" })).toEqual({
      target: "readme",
      placement: "before",
      indicator: { value: "logo", placement: "after", depth: 1 },
    })
  })

  test("moving out a level lands after the folder", () => {
    expect(drop({ drag: ["app"], over: "logo", placement: "after", steps: -1 })).toEqual({
      target: "public",
      placement: "after",
      indicator: { value: "logo", placement: "after", depth: 1 },
    })
  })

  test("moving in a level lands in the folder above", () => {
    expect(drop({ drag: ["app"], over: "readme", placement: "before", steps: 1 })).toMatchObject({
      target: "logo",
      placement: "after",
    })
  })

  test("stays between the levels that fit", () => {
    expect(drop({ drag: ["app"], over: "logo", placement: "after", steps: -5 })).toMatchObject({ target: "public" })
    expect(drop({ drag: ["app"], over: "readme", placement: "before", steps: 5 })).toMatchObject({ target: "logo" })
    expect(drop({ drag: ["logo"], over: "app", placement: "after", steps: -1 })).toMatchObject({ target: "app" })
  })

  test("the bottom of an open folder lands before its first row", () => {
    expect(drop({ drag: ["readme"], over: "src", placement: "after" })).toEqual({
      target: "app",
      placement: "before",
      indicator: { value: "src", placement: "after", depth: 2 },
    })
  })

  test("the top of the first row has no row above to draw next to", () => {
    expect(drop({ drag: ["readme"], over: "src", placement: "before" })).toEqual({
      target: "src",
      placement: "before",
      indicator: { value: "src", placement: "before", depth: 1 },
    })
  })

  test("does nothing where the row already is", () => {
    expect(drop({ drag: ["index"], over: "index", placement: "after" })).toBeNull()
    expect(drop({ drag: ["index"], over: "app", placement: "after" })).toBeNull()
    expect(drop({ drag: ["src"], over: "app", placement: "after" })).toBeNull()
  })

  test("a folder's last row can move out without leaving its place", () => {
    expect(drop({ drag: ["index"], over: "index", placement: "after", steps: -1 })).toMatchObject({
      target: "src",
      placement: "after",
    })
  })

  test("several dragged rows are skipped", () => {
    expect(drop({ drag: ["app", "index"], over: "public", placement: "before", steps: 1 })).toMatchObject({
      target: "src",
      placement: "on",
    })
  })
})

describe("getTreeDrops / dropPlacements", () => {
  test("lands before the next row when after is left out", () => {
    expect(drop({ drag: ["readme"], over: "app", placement: "after", placements: ["before"] })).toMatchObject({
      target: "index",
      placement: "before",
    })
  })

  test("lands after the previous row when before is left out", () => {
    expect(drop({ drag: ["readme"], over: "index", placement: "before", placements: ["after"] })).toMatchObject({
      target: "app",
      placement: "after",
    })
  })
})

describe("getTreeSpots", () => {
  test("lists every gap and row", () => {
    const spots = getTreeSpots({
      rows: [...rows, { value: "empty", path: ["empty"] }],
      dragValues: new Set(["app"]),
    })

    expect(spots.map((spot) => `${spot.placement} ${spot.value}`)).toEqual([
      "before src",
      "on src",
      "after src",
      "on index",
      "after index",
      "on public",
      "after public",
      "on logo",
      "after logo",
      "on readme",
      "after readme",
      "on empty",
      "after empty",
    ])
  })
})

describe("getTreeStartSpot", () => {
  test("is the gap below the row above", () => {
    const start = getTreeStartSpot({ rows, dragValues: new Set(["public"]), source: "public" })
    expect(start).toEqual({ value: "index", placement: "after" })
  })

  test("is above the first row that stays when there's no row above", () => {
    const start = getTreeStartSpot({ rows, dragValues: new Set(["src"]), source: "src" })
    expect(start).toEqual({ value: "public", placement: "before" })
  })
})
