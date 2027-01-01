// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { expect, test } from "vitest"
import * as slider from "../src"

/** Shows two thumbs, each of which can be disabled on its own */
function setup() {
  const mounted = mountMachine({
    machine: slider.machine,
    connect: slider.connect,
    props: { id: "s", defaultValue: [20, 70] },
    render(bind) {
      const root = document.createElement("div")
      bind(root, (api) => api.getRootProps())
      const firstThumb = root.appendChild(document.createElement("div"))
      bind(firstThumb, (api) => api.getThumbProps({ index: 0 }))
      const secondThumb = root.appendChild(document.createElement("div"))
      bind(secondThumb, (api) => api.getThumbProps({ index: 1 }))
      return { root, firstThumb, secondThumb }
    },
  })
  const { act, firstThumb } = mounted
  const focusFirstThumb = () => act(() => firstThumb.focus())
  // The app passes `disabled` to `getThumbProps`, which only changes the element
  const disableThumb = (thumb: HTMLElement) => act(() => thumb.setAttribute("data-disabled", ""))
  return { ...mounted, focusFirstThumb, disableThumb }
}

test("loses focus when the focused thumb is disabled", async () => {
  const { api, firstThumb, focusFirstThumb, disableThumb } = setup()
  await focusFirstThumb()
  expect(api().focused).toBe(true)
  await disableThumb(firstThumb)
  expect(api().focused).toBe(false)
})

test("keeps focus when another thumb is disabled", async () => {
  const { api, secondThumb, focusFirstThumb, disableThumb } = setup()
  await focusFirstThumb()
  await disableThumb(secondThumb)
  expect(api().focused).toBe(true)
})

test("stops dragging when the dragged thumb is disabled", async () => {
  const { api, firstThumb, send, disableThumb } = setup()
  await send({ type: "THUMB_POINTER_DOWN", index: 0 })
  expect(api().dragging).toBe(true)
  await disableThumb(firstThumb)
  expect(api().dragging).toBe(false)
  expect(api().focused).toBe(false)
})

test("keeps dragging when another thumb is disabled", async () => {
  const { api, secondThumb, send, disableThumb } = setup()
  await send({ type: "THUMB_POINTER_DOWN", index: 0 })
  await disableThumb(secondThumb)
  expect(api().dragging).toBe(true)
})
