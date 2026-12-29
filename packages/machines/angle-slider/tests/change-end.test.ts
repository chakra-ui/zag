// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { expect, test, vi } from "vitest"
import * as angleSlider from "../src"

function setup(props: Partial<angleSlider.Props> = {}) {
  const onValueChangeEnd = vi.fn()
  const mounted = mountMachine({
    machine: angleSlider.machine,
    connect: angleSlider.connect,
    props: { id: "angle", onValueChangeEnd, ...props },
    render(bind) {
      const root = document.createElement("div")
      const control = root.appendChild(document.createElement("div"))
      const thumb = control.appendChild(document.createElement("div"))
      bind(root, (api) => api.getRootProps())
      bind(control, (api) => api.getControlProps())
      bind(thumb, (api) => api.getThumbProps())
      control.getBoundingClientRect = () => new DOMRect(0, 0, 100, 100)
      return { root, thumb }
    },
  })
  return { ...mounted, onValueChangeEnd }
}

function pressKey(thumb: HTMLElement, key: string) {
  thumb.focus()
  thumb.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }))
}

test("a controlled key press reports the new value", async () => {
  const { act, thumb, onValueChangeEnd } = setup({ value: 10 })

  await act(() => pressKey(thumb, "ArrowRight"))
  expect(onValueChangeEnd).toHaveBeenCalledTimes(1)
  expect(onValueChangeEnd).toHaveBeenCalledWith({ value: 11, valueAsDegree: "11deg", reason: "keyboard" })
})

test("a controlled press reports the pressed value", async () => {
  const { act, send, onValueChangeEnd } = setup({ value: 10 })

  await act(() => {
    send({ type: "CONTROL.POINTER_DOWN", point: { x: 100, y: 50 }, angularOffset: null, src: "track-click" })
    send({ type: "DOC.POINTER_UP", src: "track-click" })
  })
  expect(onValueChangeEnd).toHaveBeenCalledTimes(1)
  expect(onValueChangeEnd).toHaveBeenCalledWith({ value: 90, valueAsDegree: "90deg", reason: "track-click" })
})

test("a value set from code during a drag is the one reported", async () => {
  const { act, api, send, onValueChangeEnd } = setup()

  await act(() => send({ type: "CONTROL.POINTER_DOWN", point: { x: 100, y: 50 }, angularOffset: null, src: "drag" }))
  await act(() => api().setValue(200))
  await act(() => send({ type: "DOC.POINTER_UP", src: "drag" }))
  expect(onValueChangeEnd).toHaveBeenCalledWith({ value: 200, valueAsDegree: "200deg", reason: "drag" })
})
