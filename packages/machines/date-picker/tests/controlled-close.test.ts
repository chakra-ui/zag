// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { expect, test } from "vitest"
import * as datePicker from "../src"

test("a click outside returns focus to the trigger when the value changes before the owner closes", async () => {
  const { act, input, send, service, setProps, trigger } = mountMachine({
    machine: datePicker.machine,
    connect: datePicker.connect,
    props: { id: "date", open: true },
    render(bind) {
      const root = document.createElement("div")
      const control = root.appendChild(document.createElement("div"))
      bind(control, (api) => api.getControlProps())
      const input = control.appendChild(document.createElement("input"))
      bind(input, (api) => api.getInputProps())
      const trigger = control.appendChild(document.createElement("button"))
      bind(trigger, (api) => api.getTriggerProps())
      const content = root.appendChild(document.createElement("div"))
      bind(content, (api) => api.getContentProps())
      return { root, input, trigger }
    },
  })

  // set by the layer when it's dismissed
  await act(() => service.context.set("restoreFocus", true))
  await act(() => send({ type: "INTERACT_OUTSIDE", src: "interact-outside", focusVisible: false }))
  await act(() => send({ type: "VALUE.SET", value: [datePicker.parse("2025-01-02")] }))

  await setProps({ open: false })
  await expect.poll(() => document.activeElement).toBe(trigger)
  expect(document.activeElement).not.toBe(input)
})
