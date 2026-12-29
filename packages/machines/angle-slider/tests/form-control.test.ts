// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { expect, test, vi } from "vitest"
import * as angleSlider from "../src"

async function setup(props: Partial<angleSlider.Props> = {}) {
  const onValueChange = vi.fn()
  const mounted = mountMachine({
    machine: angleSlider.machine,
    connect: angleSlider.connect,
    props: { id: "angle", name: "angle", onValueChange, ...props },
    render(bind) {
      const form = document.createElement("form")
      const fieldset = form.appendChild(document.createElement("fieldset"))
      const root = fieldset.appendChild(document.createElement("div"))
      const control = root.appendChild(document.createElement("div"))
      const thumb = control.appendChild(document.createElement("div"))
      const hiddenInput = root.appendChild(document.createElement("input"))
      bind(root, (api) => api.getRootProps())
      bind(control, (api) => api.getControlProps())
      bind(thumb, (api) => api.getThumbProps())
      bind(hiddenInput, (api) => api.getHiddenInputProps())
      control.getBoundingClientRect = () => new DOMRect(0, 0, 100, 100)
      return { root: form, form, fieldset, thumb, hiddenInput }
    },
  })
  await mounted.act(() => {})
  return { ...mounted, onValueChange }
}

function pressKey(thumb: HTMLElement, key: string) {
  thumb.focus()
  thumb.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }))
}

test("a disabled fieldset disables the slider until it's enabled again", async () => {
  const { act, api, fieldset, thumb, hiddenInput } = await setup()

  await act(() => fieldset.setAttribute("disabled", ""))
  await expect.poll(() => api().getRootState().disabled).toBe(true)
  expect(thumb.getAttribute("aria-disabled")).toBe("true")
  expect(hiddenInput.disabled).toBe(true)

  await act(() => pressKey(thumb, "ArrowRight"))
  expect(api().value).toBe(0)

  await act(() => fieldset.removeAttribute("disabled"))
  await expect.poll(() => api().getRootState().disabled).toBe(false)

  await act(() => pressKey(thumb, "ArrowRight"))
  expect(api().value).toBe(1)
})

test("a fieldset disabled during a drag ends the drag", async () => {
  const { act, api, send, fieldset } = await setup()

  await act(() => send({ type: "CONTROL.POINTER_DOWN", point: { x: 100, y: 50 }, angularOffset: null, src: "drag" }))
  expect(api().value).toBe(90)

  await act(() => fieldset.setAttribute("disabled", ""))
  await expect.poll(() => api().dragging).toBe(false)

  await act(() => send({ type: "DOC.POINTER_MOVE", point: { x: 50, y: 100 }, src: "drag" }))
  expect(api().value).toBe(90)
})

test("disabling the slider during a drag ends the drag", async () => {
  const { act, api, send, setProps } = await setup()

  await act(() => send({ type: "CONTROL.POINTER_DOWN", point: { x: 100, y: 50 }, angularOffset: null, src: "drag" }))
  expect(api().dragging).toBe(true)

  await setProps({ disabled: true })
  expect(api().dragging).toBe(false)
})

test("a form reset restores the initial value", async () => {
  const { act, api, form, thumb, onValueChange } = await setup({ defaultValue: 45 })

  await act(() => pressKey(thumb, "ArrowRight"))
  expect(api().value).toBe(46)

  await act(() => form.reset())
  expect(api().value).toBe(45)
  expect(onValueChange).toHaveBeenLastCalledWith({ value: 45, valueAsDegree: "45deg", reason: "form-reset" })
})
