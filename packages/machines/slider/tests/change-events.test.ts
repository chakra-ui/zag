// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { describe, expect, test, vi } from "vitest"
import * as slider from "../src"

function setup(props: Partial<slider.Props>) {
  const onValueChange = vi.fn()
  const onValueChangeEnd = vi.fn()
  const started = startMachine({
    machine: slider.machine,
    connect: slider.connect,
    props: { id: "s", onValueChange, onValueChangeEnd, ...props },
  })
  return { ...started, onValueChange, onValueChangeEnd }
}

const flush = () => new Promise((resolve) => setTimeout(resolve))

describe("slider / change events", () => {
  test("a step reports the change and its end once", async () => {
    const { api, onValueChange, onValueChangeEnd } = setup({ defaultValue: [50] })
    api().increment(0)
    await flush()
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: [51] }))
    expect(onValueChangeEnd).toHaveBeenCalledTimes(1)
    expect(onValueChangeEnd).toHaveBeenLastCalledWith(expect.objectContaining({ value: [51] }))
  })

  test("a step at max reports no change", async () => {
    const { api, onValueChange, onValueChangeEnd } = setup({ defaultValue: [100] })
    api().increment(0)
    await flush()
    expect(onValueChange).not.toHaveBeenCalled()
    expect(onValueChangeEnd).not.toHaveBeenCalled()
  })

  test("a controlled slider reports the end before its parent updates", async () => {
    const { api, onValueChangeEnd } = setup({ value: [50] })
    api().setValue([70])
    await flush()
    expect(onValueChangeEnd).toHaveBeenCalledTimes(1)
    expect(onValueChangeEnd).toHaveBeenLastCalledWith(expect.objectContaining({ value: [70] }))
  })

  test("two changes in the same tick each report their own end", async () => {
    const { api, onValueChangeEnd } = setup({ defaultValue: [50] })
    api().setValue([60])
    api().setValue([70])
    await flush()
    expect(onValueChangeEnd).toHaveBeenCalledTimes(2)
    expect(onValueChangeEnd).toHaveBeenNthCalledWith(1, expect.objectContaining({ value: [60] }))
    expect(onValueChangeEnd).toHaveBeenNthCalledWith(2, expect.objectContaining({ value: [70] }))
  })

  test("a value set between steps is reported on a step", async () => {
    const { api, onValueChange } = setup({ defaultValue: [0], step: 3 })
    api().setThumbValue(0, 100)
    await flush()
    expect(onValueChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: [99] }))
  })

  test("setting every value moves the thumbs past their old positions", async () => {
    const { api, onValueChange, onValueChangeEnd } = setup({ defaultValue: [20, 40] })
    api().setValue([60, 80])
    await flush()
    expect(api().value).toEqual([60, 80])
    expect(onValueChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: [60, 80] }))
    expect(onValueChangeEnd).toHaveBeenLastCalledWith(expect.objectContaining({ value: [60, 80] }))

    api().setValue([10, 30])
    await flush()
    expect(api().value).toEqual([10, 30])
    expect(onValueChangeEnd).toHaveBeenLastCalledWith(expect.objectContaining({ value: [10, 30] }))
  })

  test("setting more values than before adds thumbs", async () => {
    const { api } = setup({ defaultValue: [20] })
    api().setValue([30, 70])
    await flush()
    expect(api().value).toEqual([30, 70])
  })

  test("setting one thumb still stops at its neighbour", async () => {
    const { api } = setup({ defaultValue: [20, 40] })
    api().setThumbValue(0, 60)
    await flush()
    expect(api().value).toEqual([40, 40])
  })
})

describe("slider / thumb limits", () => {
  test("each thumb's limits are its neighbours", () => {
    const { api } = setup({ defaultValue: [20, 80], minStepsBetweenThumbs: 5 })
    expect(api().getThumbProps({ index: 0 })).toMatchObject({ "aria-valuemin": 0, "aria-valuemax": 75 })
    expect(api().getThumbProps({ index: 1 })).toMatchObject({ "aria-valuemin": 25, "aria-valuemax": 100 })
  })

  test("a decimal step stays free of float noise", async () => {
    const { api } = setup({ defaultValue: [0.2], max: 1, step: 0.1 })
    api().increment(0)
    await flush()
    expect(api().value).toEqual([0.3])
  })
})
