// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { expect, test, vi } from "vitest"
import * as drawer from "../src"

function setup(props: Partial<drawer.Props> = {}) {
  const onOpenChange = vi.fn()
  const onTriggerValueChange = vi.fn()

  const mounted = mountMachine({
    machine: drawer.machine,
    connect: (service, normalize) => drawer.connect(service, normalize),
    props: { id: "files", onOpenChange, onTriggerValueChange, ...props },
    render(bind) {
      const root = document.createElement("div")
      const content = root.appendChild(document.createElement("div"))
      bind(content, (api) => api.getContentProps())
      return { root }
    },
  })

  return { ...mounted, onOpenChange, onTriggerValueChange }
}

test("setTriggerValue changes the active trigger without opening the drawer", async () => {
  const { act, api, onOpenChange } = setup()

  await act(() => api().setTriggerValue("2"))

  expect(api().triggerValue).toBe("2")
  expect(api().open).toBe(false)
  expect(onOpenChange).not.toHaveBeenCalled()
})

test("setTriggerValue switches the active trigger while the drawer is open", async () => {
  const { act, api, onTriggerValueChange } = setup({ defaultOpen: true, defaultTriggerValue: "1" })

  await act(() => api().setTriggerValue("2"))

  expect(api().triggerValue).toBe("2")
  expect(api().open).toBe(true)
  expect(onTriggerValueChange).toHaveBeenCalledWith(expect.objectContaining({ value: "2" }))
})

test("setTriggerValue clears the active trigger with null", async () => {
  const { act, api } = setup({ defaultTriggerValue: "1" })

  await act(() => api().setTriggerValue(null))

  expect(api().triggerValue).toBe(null)
})
