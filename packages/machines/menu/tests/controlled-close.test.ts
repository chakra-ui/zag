// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { expect, test } from "vitest"
import * as menu from "../src"

test("a click outside doesn't move focus to the trigger when items change before the owner closes", async () => {
  const { act, content, outside, send, setProps } = mountMachine({
    machine: menu.machine,
    connect: menu.connect,
    props: { id: "actions", open: true },
    render(bind) {
      const root = document.createElement("div")
      const trigger = root.appendChild(document.createElement("button"))
      bind(trigger, (api) => api.getTriggerProps())
      const content = root.appendChild(document.createElement("div"))
      bind(content, (api) => api.getContentProps())
      const outside = root.appendChild(document.createElement("button"))
      return { root, content, outside }
    },
  })
  await expect.poll(() => document.activeElement).toBe(content)

  await act(() => send({ type: "CLOSE", src: "interact-outside", restoreFocus: false }))
  outside.focus()
  await act(() => send({ type: "ITEMS.MUTATE" }))

  await setProps({ open: false })
  await act(() => {})
  expect(document.activeElement).toBe(outside)
})
