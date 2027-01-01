// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { expect, test } from "vitest"
import * as datePicker from "../src"

/** Types the text and presses Enter. True when the browser would go on to submit the form. */
async function enterSubmits(text: string, props: Partial<datePicker.Props>) {
  const { act, input } = mountMachine({
    machine: datePicker.machine,
    connect: datePicker.connect,
    props: { id: "date", locale: "en-US", timeZone: "UTC", ...props },
    render(bind) {
      const root = document.createElement("div")
      const control = root.appendChild(document.createElement("div"))
      const input = control.appendChild(document.createElement("input"))
      bind(control, (api) => api.getControlProps())
      bind(input, (api) => api.getInputProps())
      return { root, input }
    },
  })

  let submits = false
  await act(() => {
    input.value = text
    input.dispatchEvent(new InputEvent("input", { bubbles: true }))
    submits = input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }))
  })
  return submits && input.checkValidity()
}

test("Enter submits a date inside the limits", async () => {
  const min = datePicker.parse("2026-11-10")
  expect(await enterSubmits("11/10/2026", { min })).toBe(true)
})

test("Enter on a date before min doesn't submit", async () => {
  const min = datePicker.parse("2026-11-10")
  expect(await enterSubmits("11/09/2026", { min })).toBe(false)
})

test("Enter on an unavailable date doesn't submit", async () => {
  expect(await enterSubmits("11/14/2026", { unavailable: { weekday: [0, 6] } })).toBe(false)
})
