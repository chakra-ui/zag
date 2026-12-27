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

  test("a controlled slider reports the end before its parent updates", async () => {
    const { api, onValueChangeEnd } = render({ value: [50] })
    api().setValue([70])
    await flush()
    expect(onValueChangeEnd).toHaveBeenCalledTimes(1)
    expect(onValueChangeEnd).toHaveBeenLastCalledWith({ value: [70] })
  })

  test("two changes in the same tick each report their own end", async () => {
    const { api, onValueChangeEnd } = render({ defaultValue: [50] })
    api().setValue([60])
    api().setValue([70])
    await flush()
    expect(onValueChangeEnd).toHaveBeenCalledTimes(2)
    expect(onValueChangeEnd).toHaveBeenNthCalledWith(1, { value: [60] })
    expect(onValueChangeEnd).toHaveBeenNthCalledWith(2, { value: [70] })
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

  test("setting more values than before adds thumbs", async () => {
    const { api } = render({ defaultValue: [20] })
    api().setValue([30, 70])
    await flush()
    expect(api().value).toEqual([30, 70])
  })

  test("setting one thumb still stops at its neighbour", async () => {
    const { api } = render({ defaultValue: [20, 40] })
    api().setThumbValue(0, 60)
    await flush()
    expect(api().value).toEqual([40, 40])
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
