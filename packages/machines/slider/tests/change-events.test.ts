// @vitest-environment jsdom

import { normalizeProps, VanillaMachine } from "@zag-js/vanilla"
import { afterEach, describe, expect, test, vi } from "vitest"
import { connect, machine } from "../src"

let service: VanillaMachine<any>

function render(props: Record<string, unknown>) {
  const onValueChange = vi.fn()
  const onValueChangeEnd = vi.fn()
  service = new VanillaMachine(machine, { id: "s", onValueChange, onValueChangeEnd, ...props })
  service.start()
  return { onValueChange, onValueChangeEnd, api: () => connect(service.service as any, normalizeProps) }
}

const flush = () => new Promise((resolve) => setTimeout(resolve))

afterEach(() => {
  service.stop()
})

describe("slider / change events", () => {
  test("a step reports the change and its end once", async () => {
    const { api, onValueChange, onValueChangeEnd } = render({ defaultValue: [50] })
    api().increment(0)
    await flush()
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenLastCalledWith({ value: [51] })
    expect(onValueChangeEnd).toHaveBeenCalledTimes(1)
    expect(onValueChangeEnd).toHaveBeenLastCalledWith({ value: [51] })
  })

  test("a step at max reports no change", async () => {
    const { api, onValueChange, onValueChangeEnd } = render({ defaultValue: [100] })
    api().increment(0)
    await flush()
    expect(onValueChange).not.toHaveBeenCalled()
    expect(onValueChangeEnd).not.toHaveBeenCalled()
  })

  test("a value set between steps is reported on a step", async () => {
    const { api, onValueChange } = render({ defaultValue: [0], step: 3 })
    api().setThumbValue(0, 100)
    await flush()
    expect(onValueChange).toHaveBeenLastCalledWith({ value: [99] })
  })

  test("setting every value moves the thumbs past their old positions", async () => {
    const { api, onValueChange, onValueChangeEnd } = render({ defaultValue: [20, 40] })
    api().setValue([60, 80])
    await flush()
    expect(api().value).toEqual([60, 80])
    expect(onValueChange).toHaveBeenLastCalledWith({ value: [60, 80] })
    expect(onValueChangeEnd).toHaveBeenLastCalledWith({ value: [60, 80] })

    api().setValue([10, 30])
    await flush()
    expect(api().value).toEqual([10, 30])
    expect(onValueChangeEnd).toHaveBeenLastCalledWith({ value: [10, 30] })
  })

  test.each([
    { next: [60, 80], expected: [60, 80] },
    { next: [50, 52], expected: [50, 55] },
    { next: [98, 99], expected: [95, 100] },
    { next: [-10, 120], expected: [0, 100] },
  ])("setting every value to $next keeps the thumbs in bounds and apart", async ({ next, expected }) => {
    const { api } = render({ defaultValue: [20, 40], minStepsBetweenThumbs: 5 })
    api().setValue(next)
    await flush()
    expect(api().value).toEqual(expected)
  })

  test("setting every value with a decimal step stays free of float noise", async () => {
    const { api } = render({ defaultValue: [0, 0.1], max: 1, step: 0.1, minStepsBetweenThumbs: 1 })
    api().setValue([0.2, 0.2])
    await flush()
    expect(api().value).toEqual([0.2, 0.3])
  })

  test("setting every value stays on a step when max is between steps", async () => {
    const { api } = render({ defaultValue: [0, 7], max: 60, step: 7, minStepsBetweenThumbs: 1 })
    api().setValue([58, 60])
    await flush()
    expect(api().value).toEqual([49, 56])
  })

  test("setting more values than before adds thumbs", async () => {
    const { api } = render({ defaultValue: [20] })
    api().setValue([30, 70])
    await flush()
    expect(api().value).toEqual([30, 70])
  })
})

describe("slider / thumb limits", () => {
  test("each thumb's limits are its neighbours", () => {
    const { api } = render({ defaultValue: [20, 80], minStepsBetweenThumbs: 5 })
    expect(api().getThumbProps({ index: 0 })).toMatchObject({ "aria-valuemin": 0, "aria-valuemax": 75 })
    expect(api().getThumbProps({ index: 1 })).toMatchObject({ "aria-valuemin": 25, "aria-valuemax": 100 })
  })

  test("a decimal step stays free of float noise", async () => {
    const { api } = render({ defaultValue: [0.2], max: 1, step: 0.1 })
    api().increment(0)
    await flush()
    expect(api().value).toEqual([0.3])
  })
})
