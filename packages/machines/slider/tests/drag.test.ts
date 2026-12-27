// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { describe, expect, test, vi } from "vitest"
import * as slider from "../src"

interface SetupProps extends Partial<slider.Props> {
  thumbs: number
}

// The control is 100px wide and thumbs are centered on their value, so `x` is the value under the pointer
function setup({ thumbs, ...props }: SetupProps) {
  const onValueChange = vi.fn()
  const onValueChangeEnd = vi.fn()
  const mounted = mountMachine({
    machine: slider.machine,
    connect: slider.connect,
    props: { id: "s", thumbAlignment: "center", onValueChange, onValueChangeEnd, ...props },
    render(bind) {
      const root = document.createElement("div")
      bind(root, (api) => api.getRootProps())
      const control = root.appendChild(document.createElement("div"))
      control.getBoundingClientRect = () => new DOMRect(0, 0, 100, 10)
      bind(control, (api) => api.getControlProps())
      Array.from({ length: thumbs }, (_, index) => {
        const thumb = control.appendChild(document.createElement("div"))
        bind(thumb, (api) => api.getThumbProps({ index }))
      })
      return { root }
    },
  })
  const { send } = mounted
  return {
    ...mounted,
    onValueChange,
    onValueChangeEnd,
    pressThumb: (index: number) => send({ type: "THUMB_POINTER_DOWN", index }),
    pressTrack: (x: number) => send({ type: "POINTER_DOWN", point: { x, y: 5 } }),
    dragTo: (x: number) => send({ type: "POINTER_MOVE", point: { x, y: 5 } }),
    release: () => send({ type: "POINTER_UP" }),
  }
}

const withValue = (value: number[]) => expect.objectContaining({ value })

describe("slider / drag", () => {
  test("pressing a thumb without moving reports nothing", async () => {
    const { pressThumb, release, onValueChange, onValueChangeEnd } = setup({ thumbs: 1, defaultValue: [50] })
    await pressThumb(0)
    await release()
    expect(onValueChange).not.toHaveBeenCalled()
    expect(onValueChangeEnd).not.toHaveBeenCalled()
  })

  test("reports the end once, on release", async () => {
    const { pressThumb, dragTo, release, onValueChange, onValueChangeEnd } = setup({ thumbs: 1, defaultValue: [50] })
    await pressThumb(0)
    await dragTo(60)
    await dragTo(70)
    expect(onValueChange).toHaveBeenCalledTimes(2)
    expect(onValueChangeEnd).not.toHaveBeenCalled()

    await release()
    expect(onValueChangeEnd).toHaveBeenCalledTimes(1)
    expect(onValueChangeEnd).toHaveBeenLastCalledWith(withValue([70]))
  })

  test("reports no end when the thumb is back where it started", async () => {
    const { pressThumb, dragTo, release, onValueChangeEnd } = setup({ thumbs: 1, defaultValue: [50] })
    await pressThumb(0)
    await dragTo(70)
    await dragTo(50)
    await release()
    expect(onValueChangeEnd).not.toHaveBeenCalled()
  })

  test("moves only the pressed thumb of three", async () => {
    const { api, pressThumb, dragTo } = setup({ thumbs: 3, defaultValue: [10, 40, 60] })
    await pressThumb(2)
    await dragTo(80)
    expect(api().value).toEqual([10, 40, 80])
  })

  test("moves the first of the thumbs stacked at max", async () => {
    const { api, pressThumb, dragTo } = setup({ thumbs: 3, defaultValue: [100, 100, 100] })
    await pressThumb(2)
    await dragTo(50)
    expect(api().value).toEqual([50, 100, 100])
  })

  test("keeps the minimum steps from the other thumb", async () => {
    const { api, pressThumb, dragTo } = setup({ thumbs: 2, defaultValue: [20, 60], minStepsBetweenThumbs: 10 })
    await pressThumb(0)
    await dragTo(90)
    expect(api().value).toEqual([50, 60])
  })
})

describe("slider / interrupted drag", () => {
  test("disabling the slider ends the drag", async () => {
    const { api, pressThumb, dragTo, setProps, onValueChangeEnd } = setup({ thumbs: 2, defaultValue: [30, 80] })
    await pressThumb(0)
    await dragTo(40)
    await setProps({ disabled: true })
    await dragTo(60)
    expect(api().value).toEqual([40, 80])
    expect(api().dragging).toBe(false)
    expect(onValueChangeEnd).not.toHaveBeenCalled()
  })

  test("a press after an interrupted drag moves the closest thumb", async () => {
    const { api, pressThumb, pressTrack, release, setProps, onValueChangeEnd } = setup({
      thumbs: 2,
      defaultValue: [30, 80],
    })
    await pressThumb(0)
    await setProps({ disabled: true })
    await setProps({ disabled: false })

    await pressTrack(70)
    await release()
    expect(api().value).toEqual([30, 70])
    expect(onValueChangeEnd).toHaveBeenCalledTimes(1)
    expect(onValueChangeEnd).toHaveBeenLastCalledWith(withValue([30, 70]))
  })

  test("removing the slider stops the drag", async () => {
    const { pressTrack, unmount, onValueChange, onValueChangeEnd } = setup({ thumbs: 1, defaultValue: [20] })
    await pressTrack(40)
    onValueChange.mockClear()
    unmount()

    document.dispatchEvent(new MouseEvent("pointermove", { clientX: 70, clientY: 5, buttons: 1 }))
    document.dispatchEvent(new MouseEvent("pointerup", { clientX: 70, clientY: 5 }))
    await new Promise((resolve) => setTimeout(resolve))
    expect(onValueChange).not.toHaveBeenCalled()
    expect(onValueChangeEnd).not.toHaveBeenCalled()
  })
})

describe("slider / drag past a thumb and back", () => {
  test("push leaves the pushed thumb where it ended up", async () => {
    const { api, pressThumb, dragTo } = setup({
      thumbs: 2,
      defaultValue: [20, 40],
      thumbCollisionBehavior: "push",
    })
    await pressThumb(0)
    await dragTo(70)
    expect(api().value).toEqual([70, 70])

    await dragTo(30)
    expect(api().value).toEqual([30, 70])
  })

  test("swap hands the drag over and back", async () => {
    const { api, pressThumb, dragTo } = setup({
      thumbs: 2,
      defaultValue: [20, 40],
      thumbCollisionBehavior: "swap",
    })
    await pressThumb(0)
    await dragTo(70)
    expect(api().value).toEqual([40, 70])
    expect(api().getThumbState({ index: 1 }).dragging).toBe(true)

    await dragTo(30)
    expect(api().value).toEqual([30, 40])
    expect(api().getThumbState({ index: 0 }).dragging).toBe(true)
  })
})

describe("slider / controlled drag", () => {
  test("a parent that ignores changes keeps the value", async () => {
    const { api, pressThumb, dragTo, release, onValueChange, onValueChangeEnd } = setup({
      thumbs: 2,
      value: [20, 60],
    })
    await pressThumb(0)
    await dragTo(40)
    await dragTo(50)
    await release()
    expect(onValueChange).toHaveBeenLastCalledWith(withValue([50, 60]))
    expect(api().value).toEqual([20, 60])
    expect(onValueChangeEnd).toHaveBeenCalledTimes(1)
    expect(onValueChangeEnd).toHaveBeenLastCalledWith(withValue([50, 60]))
  })

  test("a parent that ignores changes gets no end when the drag returns to its start", async () => {
    const { pressThumb, dragTo, release, onValueChangeEnd } = setup({ thumbs: 2, value: [20, 60] })
    await pressThumb(0)
    await dragTo(40)
    await dragTo(20)
    await release()
    expect(onValueChangeEnd).not.toHaveBeenCalled()
  })

  test("reports the value lowered by max during the drag", async () => {
    const { pressThumb, dragTo, setProps, release, onValueChangeEnd } = setup({ thumbs: 2, defaultValue: [20, 60] })
    await pressThumb(1)
    await dragTo(80)
    await setProps({ max: 50 })
    await release()
    expect(onValueChangeEnd).toHaveBeenCalledTimes(1)
    expect(onValueChangeEnd).toHaveBeenLastCalledWith(withValue([20, 50]))
  })

  test("stops at a thumb the parent moved during the drag", async () => {
    const { pressThumb, dragTo, setProps, onValueChange } = setup({ thumbs: 2, value: [20, 60] })
    await pressThumb(0)
    await setProps({ value: [20, 30] })
    await dragTo(80)
    expect(onValueChange).toHaveBeenLastCalledWith(withValue([30, 30]))
  })
})
