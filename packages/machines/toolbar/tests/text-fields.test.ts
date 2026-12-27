// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { afterEach, expect, test } from "vitest"
import * as toolbar from "../src"

let unmount = () => {}
afterEach(() => unmount())

async function setup() {
  const mounted = mountMachine({
    machine: toolbar.machine,
    connect: toolbar.connect,
    props: { id: "editor" },
    render(bind) {
      const root = document.createElement("div")
      bind(root, (api) => api.getRootProps())
      const cut = root.appendChild(document.createElement("button"))
      bind(cut, (api) => api.getItemProps({ value: "cut" }))
      const find = root.appendChild(document.createElement("input"))
      find.value = "query"
      bind(find, (api) => api.getInputProps({ value: "find" }))
      const popoverField = root.appendChild(document.createElement("input"))
      popoverField.value = "https://zagjs.com"
      const checkbox = root.appendChild(document.createElement("input"))
      checkbox.type = "checkbox"
      bind(checkbox, (api) => api.getInputProps({ value: "track" }))
      const paste = root.appendChild(document.createElement("button"))
      bind(paste, (api) => api.getItemProps({ value: "paste" }))
      return { root, cut, find, popoverField, checkbox, paste }
    },
  })
  unmount = mounted.unmount
  await mounted.act(() => {})
  return mounted
}

function press(el: HTMLElement, key: string, init: KeyboardEventInit = {}) {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init })
  el.dispatchEvent(event)
  return event
}

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve))

test("a text field that isn't an item keeps the arrow keys while its caret can move", async () => {
  const { act, popoverField } = await setup()
  await act(() => popoverField.focus())
  popoverField.setSelectionRange(5, 5)

  const event = press(popoverField, "ArrowLeft")
  await nextFrame()

  expect(event.defaultPrevented).toBe(false)
  expect(document.activeElement).toBe(popoverField)
})

test("an item text field keeps the arrow keys until its caret reaches that edge", async () => {
  const { act, find, checkbox } = await setup()
  await act(() => find.focus())
  find.setSelectionRange(2, 2)

  const midEvent = press(find, "ArrowRight")
  expect(midEvent.defaultPrevented).toBe(false)

  find.setSelectionRange(5, 5)
  await act(() => press(find, "ArrowRight"))
  await nextFrame()

  expect(document.activeElement).toBe(checkbox)
})

test("a text field keeps Home and End", async () => {
  const { act, find } = await setup()
  await act(() => find.focus())

  const event = press(find, "Home")
  await nextFrame()

  expect(event.defaultPrevented).toBe(false)
  expect(document.activeElement).toBe(find)
})

test("shift with an arrow key keeps extending the text selection", async () => {
  const { act, find } = await setup()
  await act(() => find.focus())
  find.setSelectionRange(5, 5)

  const event = press(find, "ArrowRight", { shiftKey: true })

  expect(event.defaultPrevented).toBe(false)
})

test("a checkbox input merged with getInputProps stays a checkbox", async () => {
  const { checkbox } = await setup()

  expect(checkbox.type).toBe("checkbox")
})

test("a checkbox input leaves the arrow keys, Home and End to the toolbar", async () => {
  const { act, checkbox, cut, paste } = await setup()
  await act(() => checkbox.focus())

  await act(() => press(checkbox, "ArrowRight"))
  await nextFrame()
  expect(document.activeElement).toBe(paste)

  await act(() => press(paste, "Home"))
  await nextFrame()
  expect(document.activeElement).toBe(cut)
})

test("an email field, which hides its caret, keeps Home, End and the arrow keys", async () => {
  const { act, root } = await setup()
  const email = root.appendChild(document.createElement("input"))
  email.type = "email"
  email.value = "ada@zagjs.com"
  await act(() => email.focus())

  expect(press(email, "End").defaultPrevented).toBe(false)
  expect(press(email, "ArrowRight").defaultPrevented).toBe(false)
})

test("an empty email field lets the arrow keys move on", async () => {
  const { act, root, paste } = await setup()
  const email = root.insertBefore(document.createElement("input"), paste)
  email.type = "email"
  await act(() => email.focus())

  expect(press(email, "ArrowRight").defaultPrevented).toBe(true)
})
