import { describe, expect, test } from "vitest"
import { getMarkerState } from "../src/slider.utils"

function createContext(value: number[], origin: "start" | "center" | "end" = "start") {
  return {
    context: { get: (key: string) => (key === "value" ? value : undefined) },
    prop: (key: string) => ({ min: 0, max: 100, origin })[key],
  } as any
}

function states(value: number[], origin: "start" | "center" | "end" = "start") {
  const ctx = createContext(value, origin)
  return [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((marker) => getMarkerState(ctx, marker))
}

describe("getMarkerState", () => {
  test("marks the filled part from the start", () => {
    expect(states([70])).toEqual([
      "under-value",
      "under-value",
      "under-value",
      "under-value",
      "under-value",
      "under-value",
      "under-value",
      "at-value",
      "over-value",
      "over-value",
      "over-value",
    ])
  })

  test("marks the filled part from the center when the thumb is above it", () => {
    expect(states([70], "center")).toEqual([
      "over-value",
      "over-value",
      "over-value",
      "over-value",
      "over-value",
      "under-value",
      "under-value",
      "at-value",
      "over-value",
      "over-value",
      "over-value",
    ])
  })

  test("marks the filled part from the center when the thumb is below it", () => {
    expect(states([30], "center")).toEqual([
      "over-value",
      "over-value",
      "over-value",
      "at-value",
      "under-value",
      "under-value",
      "over-value",
      "over-value",
      "over-value",
      "over-value",
      "over-value",
    ])
  })

  test("marks the filled part from the end", () => {
    expect(states([70], "end")).toEqual([
      "over-value",
      "over-value",
      "over-value",
      "over-value",
      "over-value",
      "over-value",
      "over-value",
      "at-value",
      "under-value",
      "under-value",
      "under-value",
    ])
  })

  test("keeps the range slider states between the thumbs", () => {
    const ctx = createContext([30, 70])
    expect(getMarkerState(ctx, 20)).toBe("under-value")
    expect(getMarkerState(ctx, 50)).toBe("at-value")
    expect(getMarkerState(ctx, 80)).toBe("over-value")
  })
})
