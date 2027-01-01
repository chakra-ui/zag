// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { expect, test, vi } from "vitest"
import * as datePicker from "../src"

function mount(props: Partial<datePicker.Props>) {
  return mountMachine({
    machine: datePicker.machine,
    connect: datePicker.connect,
    props: { id: "date", locale: "en-US", timeZone: "UTC", ...props },
    render(bind) {
      const root = document.createElement("div")
      const input = root.appendChild(document.createElement("input"))
      bind(input, (api) => api.getInputProps())
      return { root, input }
    },
  })
}

const typeAndOpen = (input: HTMLInputElement, text: string) => {
  input.value = text
  input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", altKey: true, bubbles: true }))
}

test("Alt + ArrowDown commits the typed date and opens, both with the same reason", async () => {
  const onValueChange = vi.fn()
  const onOpenChange = vi.fn()
  const { act, input, service } = mount({ onValueChange, onOpenChange })

  await act(() => typeAndOpen(input, "12/24/2026"))

  expect(service.state.get()).toBe("open")
  expect(onValueChange).toHaveBeenCalledTimes(1)
  expect(onValueChange.mock.calls[0][0]).toMatchObject({ valueAsString: ["12/24/2026"], reason: "arrow-key" })
  expect(onOpenChange).toHaveBeenCalledTimes(1)
  expect(onOpenChange.mock.calls[0][0]).toMatchObject({ open: true, reason: "arrow-key" })
})

test("Alt + ArrowDown opens on the typed date when the owner holds the value", async () => {
  const onValueChange = vi.fn()
  const { act, input, service } = mount({ value: [datePicker.parse("2026-11-12")], onValueChange })

  await act(() => typeAndOpen(input, "12/24/2026"))

  expect(service.state.get()).toBe("open")
  expect(service.context.get("focusedValue").toString()).toBe("2026-12-24")
})

test("Alt + ArrowDown opens on the selected date when the text isn't a date", async () => {
  const { act, input, send, service } = mount({ defaultValue: [datePicker.parse("2026-11-12")] })
  await act(() => send({ type: "FOCUS.SET", value: datePicker.parse("2027-02-01") }))

  await act(() => typeAndOpen(input, "99/99"))

  expect(service.state.get()).toBe("open")
  expect(service.context.get("focusedValue").toString()).toBe("2026-11-12")
})

test("Alt + ArrowDown asks the owner to open when open is controlled", async () => {
  const onValueChange = vi.fn()
  const onOpenChange = vi.fn()
  const { act, input, service, setProps } = mount({ open: false, onValueChange, onOpenChange })

  await act(() => typeAndOpen(input, "12/24/2026"))
  expect(service.state.get()).not.toBe("open")
  expect(onValueChange).toHaveBeenCalledTimes(1)
  expect(onOpenChange).toHaveBeenCalledTimes(1)

  await setProps({ open: true })
  expect(service.state.get()).toBe("open")
  expect(service.context.get("focusedValue").toString()).toBe("2026-12-24")
})
