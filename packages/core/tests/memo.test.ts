import { describe, expect, test } from "vitest"
import { memo } from "../src/memo"

function setup() {
  let runs = 0
  const compute = memo(
    (args: { refs?: object; value: string }) => [args.value],
    ([value]) => {
      runs++
      return value.toUpperCase()
    },
  )
  return { compute, runs: () => runs }
}

describe("memo", () => {
  test("keeps one cache per instance", () => {
    const { compute, runs } = setup()
    const a = { refs: {}, value: "a" }
    const b = { refs: {}, value: "b" }

    expect(compute(a)).toBe("A")
    expect(compute(b)).toBe("B")
    expect(compute(a)).toBe("A")
    expect(compute(b)).toBe("B")
    expect(runs()).toBe(2)
  })

  test("recomputes when an instance's deps change", () => {
    const { compute, runs } = setup()
    const refs = {}

    compute({ refs, value: "a" })
    expect(compute({ refs, value: "b" })).toBe("B")
    expect(runs()).toBe(2)
  })

  test("shares one cache without refs", () => {
    const { compute, runs } = setup()

    compute({ value: "a" })
    compute({ value: "a" })
    expect(runs()).toBe(1)

    compute({ value: "b" })
    expect(runs()).toBe(2)
  })

  test("computes on the first call even with no deps", () => {
    let runs = 0
    const compute = memo(
      () => [],
      () => ++runs,
    )

    expect(compute(undefined)).toBe(1)
    expect(compute(undefined)).toBe(1)
  })
})
