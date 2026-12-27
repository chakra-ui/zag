import { describe, expect, test } from "vitest"
import {
  getCloneCount,
  getFlickVelocity,
  getPageForIndex,
  getPageSnapPoints,
  isSnapTarget,
} from "../src/carousel.utils"

describe("getFlickVelocity", () => {
  test("keeps a fast release over a long enough drag", () => {
    expect(getFlickVelocity({ velocity: 1.2, distance: 50 })).toBe(1.2)
    expect(getFlickVelocity({ velocity: -0.5, distance: -40 })).toBe(-0.5)
  })

  test("is zero for slow drags and click jitter", () => {
    expect(getFlickVelocity({ velocity: 0.2, distance: 50 })).toBe(0)
    expect(getFlickVelocity({ velocity: 2, distance: 5 })).toBe(0)
  })
})

describe("page helpers", () => {
  test("isSnapTarget marks every perMove-th slide", () => {
    expect([0, 1, 2, 3, 4].map((index) => isSnapTarget({ index, perMove: 2 }))).toEqual([
      true,
      false,
      true,
      false,
      true,
    ])
  })

  test("getPageForIndex returns the containing page", () => {
    expect(getPageForIndex({ index: 2, perMove: 5, pageCount: 2 })).toBe(0)
    expect(getPageForIndex({ index: 7, perMove: 5, pageCount: 2 })).toBe(1)
    expect(getPageForIndex({ index: 3, perMove: 0, pageCount: 2 })).toBeUndefined()
  })
})

describe("getPageSnapPoints", () => {
  test("auto moves a whole page at a time", () => {
    expect(getPageSnapPoints({ count: 6, slidesPerMove: "auto", slidesPerPage: 2 })).toEqual([0, 2, 4])
    expect(getPageSnapPoints({ count: 6, slidesPerMove: "auto", slidesPerPage: 1 })).toEqual([0, 1, 2, 3, 4, 5])
  })

  test("a set number of slides per move adds pages in between", () => {
    expect(getPageSnapPoints({ count: 6, slidesPerMove: 1, slidesPerPage: 2 })).toEqual([0, 1, 2, 3, 4])
  })

  test("slides that all fit make one page", () => {
    expect(getPageSnapPoints({ count: 3, slidesPerMove: "auto", slidesPerPage: 3 })).toEqual([0])
  })

  test("there are no pages without slides, a page size or a move", () => {
    expect(getPageSnapPoints({ count: undefined, slidesPerMove: "auto", slidesPerPage: 2 })).toEqual([])
    expect(getPageSnapPoints({ count: 0, slidesPerMove: "auto", slidesPerPage: 2 })).toEqual([])
    expect(getPageSnapPoints({ count: 6, slidesPerMove: "auto", slidesPerPage: 0 })).toEqual([])
    expect(getPageSnapPoints({ count: 6, slidesPerMove: 0, slidesPerPage: 2 })).toEqual([])
  })
})

describe("getCloneCount", () => {
  test("copies a page plus a move at each end", () => {
    expect(getCloneCount({ count: 6, slidesPerPage: 2, perMove: 2 })).toBe(4)
    expect(getCloneCount({ count: 6, slidesPerPage: 2, perMove: 1 })).toBe(3)
  })

  test("never copies more slides than there are", () => {
    expect(getCloneCount({ count: 3, slidesPerPage: 2, perMove: 2 })).toBe(3)
  })

  test("copies nothing when every slide fits", () => {
    expect(getCloneCount({ count: 2, slidesPerPage: 2, perMove: 1 })).toBe(0)
  })
})
