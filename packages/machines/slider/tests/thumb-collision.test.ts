import { describe, expect, test } from "vitest"
import type { ThumbCollisionBehavior } from "../src"
import { resolveThumbCollision } from "../src/slider.utils"

interface MoveOptions {
  behavior: ThumbCollisionBehavior
  values: number[]
  index: number
  to: number
  gap?: number
}

function move({ behavior, values, index, to, gap = 0 }: MoveOptions) {
  return resolveThumbCollision(behavior, index, to, values, 0, 100, 1, gap)
}

describe("slider / thumb collision", () => {
  test("none: keeps the minimum steps from the next thumb", () => {
    const result = move({ behavior: "none", values: [20, 60], index: 0, to: 80, gap: 10 })
    expect(result.values).toEqual([50, 60])
  })

  test("none: keeps the minimum steps from the previous thumb", () => {
    const result = move({ behavior: "none", values: [20, 60], index: 1, to: 5, gap: 10 })
    expect(result.values).toEqual([20, 30])
  })

  test("push: moves every thumb in the way", () => {
    const result = move({ behavior: "push", values: [10, 40, 60], index: 0, to: 70, gap: 5 })
    expect(result.values).toEqual([70, 75, 80])
  })

  test("push: leaves room for the pushed thumbs at max", () => {
    const result = move({ behavior: "push", values: [10, 40, 60], index: 0, to: 100, gap: 5 })
    expect(result.values).toEqual([90, 95, 100])
  })

  test("push: leaves room for the pushed thumbs at min", () => {
    const result = move({ behavior: "push", values: [10, 40, 60], index: 2, to: 0, gap: 5 })
    expect(result.values).toEqual([0, 5, 10])
  })

  test("swap: hands the drag to the thumb it crossed", () => {
    const result = move({ behavior: "swap", values: [20, 60], index: 0, to: 80 })
    expect(result).toEqual({ values: [60, 80], index: 1, swapped: true })
  })

  test("swap: keeps the minimum steps after crossing", () => {
    const result = move({ behavior: "swap", values: [20, 60], index: 0, to: 62, gap: 10 })
    expect(result.values[1] - result.values[0]).toBe(10)
  })

  test("swap: does nothing special before the thumbs meet", () => {
    const result = move({ behavior: "swap", values: [20, 60], index: 0, to: 40 })
    expect(result).toEqual({ values: [40, 60], index: 0, swapped: false })
  })

  test("swap: waits until the thumb reaches its neighbour, not the minimum steps before it", () => {
    const before = move({ behavior: "swap", values: [40, 45], index: 0, to: 44, gap: 5 })
    expect(before).toEqual({ values: [40, 45], index: 0, swapped: false })

    const reached = move({ behavior: "swap", values: [40, 45], index: 0, to: 45, gap: 5 })
    expect(reached).toEqual({ values: [40, 45], index: 1, swapped: true })
  })

  test("swap: waits for the neighbour when moving down too", () => {
    const before = move({ behavior: "swap", values: [25, 40], index: 1, to: 29, gap: 5 })
    expect(before).toEqual({ values: [25, 30], index: 1, swapped: false })

    const reached = move({ behavior: "swap", values: [25, 40], index: 1, to: 25, gap: 5 })
    expect(reached).toEqual({ values: [25, 30], index: 0, swapped: true })
  })
})
