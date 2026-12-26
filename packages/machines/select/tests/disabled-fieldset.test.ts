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
