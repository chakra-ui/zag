// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { expect, test, vi } from "vitest"
import * as slider from "../src"

function setup() {
  const onFocusChange = vi.fn()
  const mounted = mountMachine({
    machine: slider.machine,
    connect: slider.connect,
    props: { id: "s", defaultValue: [50], onFocusChange },
    render(bind) {
      const root = document.createElement("div")
      bind(root, (api) => api.getRootProps())
      const thumb = root.appendChild(document.createElement("div"))
      bind(thumb, (api) => api.getThumbProps({ index: 0 }))
      return { root, thumb }
    },
  })
  const { act, service, setProps, thumb } = mounted
  const focusThumb = () => act(() => thumb.focus())
  // Stays within a frame, since the browser drops focus from a disabled thumb on the next one
  const toggleDisabled = async () => {
    service.updateProps({ id: "s", disabled: true })
    await Promise.resolve()
    await setProps({ disabled: false })
  }
  return { ...mounted, focusThumb, toggleDisabled, onFocusChange }
}

test("a focused slider loses focus when disabled", async () => {
  const { api, focusThumb, setProps, onFocusChange } = setup()
  await focusThumb()
  expect(api().focused).toBe(true)
  await setProps({ disabled: true })
  expect(api().focused).toBe(false)
  expect(onFocusChange).toHaveBeenLastCalledWith(expect.objectContaining({ focusedIndex: -1 }))
})

test("a drag ends when disabled", async () => {
  const { api, send, setProps, onFocusChange } = setup()
  await send({ type: "THUMB_POINTER_DOWN", index: 0 })
  expect(api().dragging).toBe(true)
  await setProps({ disabled: true })
  expect(api().dragging).toBe(false)
  expect(api().focused).toBe(false)
  expect(onFocusChange).toHaveBeenLastCalledWith(expect.objectContaining({ focusedIndex: -1 }))
})

test("loses focus when enabled right away and the browser moved focus", async () => {
  const { api, thumb, service, focusThumb, setProps } = setup()
  await focusThumb()
  service.updateProps({ id: "s", disabled: true })
  thumb.blur()
  await setProps({ disabled: false })
  expect(api().focused).toBe(false)
})

test("keeps focus when enabled before the browser moves it", async () => {
  const { api, thumb, focusThumb, toggleDisabled, onFocusChange } = setup()
  await focusThumb()
  await toggleDisabled()
  expect(document.activeElement).toBe(thumb)
  expect(api().focused).toBe(true)
  expect(onFocusChange).toHaveBeenLastCalledWith(expect.objectContaining({ focusedIndex: 0 }))
})
