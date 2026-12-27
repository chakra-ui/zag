// @vitest-environment jsdom

import { installDomShims } from "@zag-js/testing/dom"
import { mountMachine } from "@zag-js/testing/machine"
import { afterEach, expect, test } from "vitest"
import * as popover from "../src"

// positioning needs ResizeObserver
installDomShims()

let unmount = () => {}
afterEach(() => unmount())

async function setup(options: { disabled?: boolean } = {}) {
  const mounted = mountMachine({
    machine: popover.machine,
    connect: popover.connect,
    props: { id: "link" },
    render(bind) {
      const root = document.createElement("div")
      const trigger = root.appendChild(document.createElement("button"))
      bind(trigger, (api) => api.getTriggerProps({ disabled: options.disabled }))
      const positioner = root.appendChild(document.createElement("div"))
      bind(positioner, (api) => api.getPositionerProps())
      const content = positioner.appendChild(document.createElement("div"))
      bind(content, (api) => api.getContentProps())
      return { root, trigger }
    },
  })
  unmount = mounted.unmount
  await mounted.act(() => {})
  return mounted
}

test("a disabled trigger is natively disabled", async () => {
  const { trigger } = await setup({ disabled: true })

  expect(trigger.disabled).toBe(true)
  expect(trigger.hasAttribute("data-disabled")).toBe(true)
})

test("a disabled trigger doesn't open the popover", async () => {
  const { act, api, trigger } = await setup({ disabled: true })
  await act(() => trigger.dispatchEvent(new MouseEvent("click", { bubbles: true })))

  expect(api().open).toBe(false)
})

test("a trigger marked aria-disabled stays focusable but doesn't open the popover", async () => {
  const { act, api, trigger } = await setup()
  trigger.setAttribute("aria-disabled", "true")
  await act(() => trigger.click())

  expect(trigger.disabled).toBe(false)
  expect(api().open).toBe(false)
})

test("a trigger marked data-disabled doesn't open the popover", async () => {
  const { act, api, trigger } = await setup()
  trigger.setAttribute("data-disabled", "")
  await act(() => trigger.click())

  expect(api().open).toBe(false)
})

test("an enabled trigger opens the popover", async () => {
  const { act, api, trigger } = await setup()
  await act(() => trigger.click())

  expect(api().open).toBe(true)
})
