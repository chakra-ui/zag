// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { expect, test } from "vitest"
import * as select from "../src"

test("a disabled fieldset disables the trigger until it's enabled again", async () => {
  const collection = select.collection({ items: ["apple", "banana"] })
  const { act, fieldset, trigger } = mountMachine({
    machine: select.machine,
    connect: select.connect,
    props: { id: "fruit", name: "fruit", collection },
    render(bind) {
      const root = document.createElement("form")
      const fieldset = root.appendChild(document.createElement("fieldset"))
      const trigger = fieldset.appendChild(document.createElement("button"))
      bind(trigger, (api) => api.getTriggerProps())
      const hiddenSelect = fieldset.appendChild(document.createElement("select"))
      bind(hiddenSelect, (api) => api.getHiddenSelectProps())
      return { root, fieldset, trigger }
    },
  })
  await act(() => {})

  await act(() => fieldset.setAttribute("disabled", ""))
  await expect.poll(() => trigger.disabled).toBe(true)

  await act(() => fieldset.removeAttribute("disabled"))
  await expect.poll(() => trigger.disabled).toBe(false)
})

test("a fieldset disabled while the list is open blocks its keys", async () => {
  const collection = select.collection({ items: ["apple", "banana"] })
  const { act, api, fieldset, content } = mountMachine({
    machine: select.machine,
    connect: select.connect,
    props: { id: "fruit", name: "fruit", collection, defaultOpen: true, defaultHighlightedValue: "banana" },
    render(bind) {
      const root = document.createElement("form")
      const fieldset = root.appendChild(document.createElement("fieldset"))
      const trigger = fieldset.appendChild(document.createElement("button"))
      bind(trigger, (api) => api.getTriggerProps())
      const hiddenSelect = fieldset.appendChild(document.createElement("select"))
      bind(hiddenSelect, (api) => api.getHiddenSelectProps())
      // Portaled, so the fieldset doesn't disable it
      const content = root.appendChild(document.createElement("div"))
      bind(content, (api) => api.getContentProps())
      return { root, fieldset, content }
    },
  })
  await act(() => {})
  const pressEnter = () =>
    act(() => {
      content.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }))
    })

  await act(() => fieldset.setAttribute("disabled", ""))
  await expect.poll(() => api().getRootState().disabled).toBe(true)
  await pressEnter()
  expect(api().value).toEqual([])

  await act(() => fieldset.removeAttribute("disabled"))
  await expect.poll(() => api().getRootState().disabled).toBe(false)
  await pressEnter()
  expect(api().value).toEqual(["banana"])
})
