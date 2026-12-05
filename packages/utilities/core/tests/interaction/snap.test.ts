import { describe, expect, test } from "vitest"
import { addPoints } from "../../src/geometry"
import { createBoxEdit, createSnapIndex, getGuides, snapMove, snapResize } from "../../src/interaction"

// a 100×100 target at (200, 0): x lines at 200, 250, 300; y lines at 0, 50, 100
const target = { x: 200, y: 0, width: 100, height: 100 }

describe("createSnapIndex", () => {
  test("collects each target's edges and center on both axes", () => {
    const index = createSnapIndex([target])
    expect(index.x.map((entry) => entry.value)).toEqual([200, 250, 300])
    expect(index.y.map((entry) => entry.value)).toEqual([0, 50, 100])
  })

  test("adds free lines and keeps every axis sorted", () => {
    const index = createSnapIndex([target], { x: [120], y: [400] })
    expect(index.x.map((entry) => entry.value)).toEqual([120, 200, 250, 300])
    expect(index.y.map((entry) => entry.value)).toEqual([0, 50, 100, 400])
  })
})

describe("snapMove", () => {
  test("nudges the nearest edge onto a target edge", () => {
    const index = createSnapIndex([target])
    // right edge at 196, 4 short of the target's left edge
    const box = { x: 146, y: 300, width: 50, height: 50 }
    expect(snapMove(box, index).nudge).toEqual({ x: 4, y: 0 })
  })

  test("snaps centers to centers", () => {
    const index = createSnapIndex([target])
    // center at 247, 3 short of the target's center
    const box = { x: 222, y: 300, width: 50, height: 50 }
    expect(snapMove(box, index).nudge).toEqual({ x: 3, y: 0 })
  })

  test("snaps each axis on its own", () => {
    const index = createSnapIndex([target])
    // left edge 5 past the target's right edge; top edge 2 below the target's center
    const box = { x: 305, y: 52, width: 40, height: 40 }
    expect(snapMove(box, index).nudge).toEqual({ x: -5, y: -2 })
  })

  test("picks the nearest target when several are in range", () => {
    const index = createSnapIndex([], { x: [100, 106] })
    const box = { x: 103.5, y: 0, width: 10, height: 10 }
    expect(snapMove(box, index).nudge.x).toBe(2.5)
  })

  test("snaps at exactly the threshold, and not past it", () => {
    const index = createSnapIndex([], { x: [100] })
    expect(snapMove({ x: 92, y: 0, width: 0, height: 0 }, index).nudge.x).toBe(8)
    expect(snapMove({ x: 91, y: 0, width: 0, height: 0 }, index).nudge.x).toBe(0)
  })

  test("a threshold divided by the zoom stays the same on screen", () => {
    const index = createSnapIndex([], { x: [100] })
    const zoom = 2
    // 5 units is 10 screen pixels at 200%: out of an 8 pixel reach
    const box = { x: 95, y: 0, width: 0, height: 0 }
    expect(snapMove(box, index, { threshold: 8 / zoom }).nudge.x).toBe(0)
    expect(snapMove(box, index, { threshold: 8 }).nudge.x).toBe(5)
  })

  test("leaves the box alone with no targets", () => {
    expect(snapMove({ x: 1, y: 2, width: 3, height: 4 }, createSnapIndex([])).nudge).toEqual({ x: 0, y: 0 })
  })
})

describe("snapResize", () => {
  const index = createSnapIndex([target])

  test("from the top-left handle, snaps the left and top edges", () => {
    // left edge 4 past the target's right edge, top edge 3 below its bottom
    const box = { x: 304, y: 103, width: 50, height: 50 }
    expect(snapResize(box, index, { handle: "nw" }).nudge).toEqual({ x: -4, y: -3 })
  })

  test("from the bottom-right handle, snaps the right and bottom edges", () => {
    const box = { x: 150, y: 40, width: 47, height: 57 }
    expect(snapResize(box, index, { handle: "se" }).nudge).toEqual({ x: 3, y: 3 })
  })

  test("an edge handle snaps only its own axis", () => {
    const box = { x: 150, y: 97, width: 47, height: 10 }
    expect(snapResize(box, index, { handle: "e" }).nudge).toEqual({ x: 3, y: 0 })
  })

  test("doesn't snap the edges or center the handle leaves in place", () => {
    // the left edge sits 2 from the target's left edge, but the east handle doesn't move it
    const box = { x: 198, y: 300, width: 160, height: 10 }
    expect(snapResize(box, index, { handle: "e" }).nudge).toEqual({ x: 0, y: 0 })
  })

  test("from the center, the opposite edge can snap, and the nudge turns around", () => {
    // dragged right edge at 380 is far off; the mirrored left edge is 2 past 300
    const box = { x: 302, y: 300, width: 78, height: 10 }
    expect(snapResize(box, index, { handle: "e", origin: "center" }).nudge).toEqual({ x: 2, y: 0 })
  })

  test("with a locked ratio, the nearer axis snaps and the pointer moves along the ratio", () => {
    const box = { x: 150, y: 40, width: 46, height: 58 }
    // right edge 4 off, bottom edge 2 off
    expect(snapResize(box, index, { handle: "se", aspectRatio: 1 }).nudge).toEqual({ x: 2, y: 2 })
    expect(snapResize(box, index, { handle: "se", aspectRatio: 2 }).nudge).toEqual({ x: 4, y: 2 })
  })

  test("with a locked ratio, a top-right handle moves the pointer up as the box widens", () => {
    // right edge 3 short of 200
    const box = { x: 150, y: 300, width: 47, height: 47 }
    expect(snapResize(box, index, { handle: "ne", aspectRatio: 1 }).nudge).toEqual({ x: 3, y: -3 })
  })
})

describe("getGuides", () => {
  test("draws a guide for each edge that lines up, across the box and the target", () => {
    const index = createSnapIndex([target])
    const box = { x: 150, y: 200, width: 50, height: 40 }
    expect(getGuides(box, index)).toEqual([{ type: "edge", axis: "x", position: 200, start: 0, end: 240 }])
  })

  test("one guide spans every target lined up on it", () => {
    const index = createSnapIndex([target, { x: 200, y: 500, width: 20, height: 20 }])
    const box = { x: 150, y: 200, width: 50, height: 40 }
    expect(getGuides(box, index)).toEqual([{ type: "edge", axis: "x", position: 200, start: 0, end: 520 }])
  })

  test("a free line only spans the box", () => {
    const index = createSnapIndex([], { y: [500] })
    const box = { x: 10, y: 500, width: 30, height: 30 }
    expect(getGuides(box, index)).toEqual([{ type: "edge", axis: "y", position: 500, start: 10, end: 40 }])
  })

  test("draws nothing for an edge that's close but not lined up", () => {
    const index = createSnapIndex([target])
    expect(getGuides({ x: 150, y: 200, width: 49, height: 40 }, index)).toEqual([])
  })

  test("with a handle, only the moving edges get guides", () => {
    const index = createSnapIndex([target])
    // left edge lines up at 200, but the east handle moves only the right edge
    const box = { x: 200, y: 200, width: 60, height: 40 }
    expect(getGuides(box, index, { handle: "e" })).toEqual([])
    expect(getGuides(box, index)).toHaveLength(1)
  })
})

describe("with createBoxEdit", () => {
  test("a move lands on the target and the guide matches the final box", () => {
    const index = createSnapIndex([target])
    const edit = createBoxEdit({ type: "move", box: { x: 0, y: 300, width: 50, height: 50 }, point: { x: 0, y: 0 } })

    const point = { x: 146, y: 0 }
    const { nudge } = snapMove(edit.update(point), index)
    const box = edit.update(addPoints(point, nudge))

    expect(box).toEqual({ x: 150, y: 300, width: 50, height: 50 })
    expect(getGuides(box, index)).toEqual([{ type: "edge", axis: "x", position: 200, start: 0, end: 350 }])
  })

  test("a resize snaps the dragged edge", () => {
    const index = createSnapIndex([target])
    const edit = createBoxEdit({
      type: "resize",
      box: { x: 100, y: 300, width: 50, height: 50 },
      handle: "e",
      point: { x: 150, y: 325 },
    })

    const point = { x: 196, y: 325 }
    const { nudge } = snapResize(edit.update(point), index, { handle: "e" })
    expect(edit.update(addPoints(point, nudge)).width).toBe(100)
  })

  test("with a locked ratio, a snap holds whichever axis drives the size", () => {
    const index = createSnapIndex([], { x: [200], y: [300] })
    const rules = { aspectRatio: 1 }
    const start = { x: 100, y: 100, width: 50, height: 50 }

    // the pointer runs far down, so width drives: the right edge snaps to 200
    const wide = createBoxEdit({ type: "resize", box: start, handle: "se", point: { x: 150, y: 150 } })
    const pointA = { x: 197, y: 400 }
    const nudgeA = snapResize(wide.update(pointA, rules), index, { handle: "se", aspectRatio: 1 }).nudge
    expect(wide.update(addPoints(pointA, nudgeA), rules)).toEqual({ x: 100, y: 100, width: 100, height: 100 })

    // the pointer runs far right, so height drives: the bottom edge snaps to 300
    const tall = createBoxEdit({ type: "resize", box: start, handle: "se", point: { x: 150, y: 150 } })
    const pointB = { x: 400, y: 297 }
    const nudgeB = snapResize(tall.update(pointB, rules), index, { handle: "se", aspectRatio: 1 }).nudge
    expect(tall.update(addPoints(pointB, nudgeB), rules)).toEqual({ x: 100, y: 100, width: 200, height: 200 })
  })

  test("limits win over a snap, and no guide claims the missed line", () => {
    const index = createSnapIndex([target])
    const edit = createBoxEdit({ type: "move", box: { x: 0, y: 300, width: 50, height: 50 }, point: { x: 0, y: 0 } })
    const boundary = { x: 0, y: 0, width: 196, height: 600 }

    const point = { x: 146, y: 0 }
    const { nudge } = snapMove(edit.update(point), index)
    const box = edit.update(addPoints(point, nudge), { boundary })

    expect(box.x + box.width).toBe(196)
    expect(getGuides(box, index)).toEqual([])
  })
})
