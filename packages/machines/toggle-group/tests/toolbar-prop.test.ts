// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import type { ToolbarContext } from "@zag-js/types"
import { afterEach, expect, test } from "vitest"
import * as toggleGroup from "../src"

let unmount = () => {}
afterEach(() => unmount())

function setup(toolbar: ToolbarContext, props: Partial<toggleGroup.Props> = {}) {
  const mounted = mountMachine({
    machine: toggleGroup.machine,
    connect: toggleGroup.connect,
    props: { id: "format", toolbar, ...props },
    render(bind) {
      const root = document.createElement("div")
      bind(root, (api) => api.getRootProps())
      const bold = root.appendChild(document.createElement("button"))
      bind(bold, (api) => api.getItemProps({ value: "bold" }))
      return { root, bold }
    },
  })
  unmount = mounted.unmount
  return { ...mounted, root: mounted.root as HTMLElement }
}

test("leaves the tab stop to the toolbar", () => {
  const { bold, root } = setup({ disabled: false, orientation: "horizontal" })

  expect(root.hasAttribute("tabindex")).toBe(false)
  expect(bold.hasAttribute("tabindex")).toBe(false)
})

test("leaves the arrow keys to the toolbar", () => {
  const { bold } = setup({ disabled: false, orientation: "horizontal" })
  const event = new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true })
  bold.dispatchEvent(event)

  expect(event.defaultPrevented).toBe(false)
})

test("takes the toolbar's disabled state, without disabling its items natively", () => {
  const { api, bold } = setup({ disabled: true, orientation: "horizontal" })

  expect(api().getItemState({ value: "bold" }).disabled).toBe(true)
  expect(bold.getAttribute("data-disabled")).toBe("")
  expect(bold.disabled).toBe(false)
})

test("takes the toolbar's orientation unless it has its own", () => {
  const fromToolbar = setup({ disabled: false, orientation: "vertical" })
  expect(fromToolbar.root.getAttribute("data-orientation")).toBe("vertical")
  fromToolbar.unmount()

  const own = setup({ disabled: false, orientation: "vertical" }, { orientation: "horizontal" })
  expect(own.root.getAttribute("data-orientation")).toBe("horizontal")
})

test("marks a disabled item aria-disabled, since it isn't natively disabled", () => {
  const { bold } = setup({ disabled: false, orientation: "horizontal" }, { disabled: true })

  expect(bold.disabled).toBe(false)
  expect(bold.getAttribute("aria-disabled")).toBe("true")
})
