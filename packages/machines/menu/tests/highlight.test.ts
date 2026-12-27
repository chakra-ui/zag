// @vitest-environment jsdom

import { installDomShims } from "@zag-js/testing/dom"
import { mountMachine } from "@zag-js/testing/machine"
import { describe, expect, test } from "vitest"
import * as menu from "../src"

installDomShims()

const VALUES = ["new", "open", "save"]

function mountMenu(options: { contentHidden?: boolean; hiddenItem?: string }) {
  return mountMachine({
    machine: menu.machine,
    connect: (service, normalize) => menu.connect(service, normalize),
    props: { id: "file" },
    render(bind) {
      const root = document.createElement("div")
      bind(root.appendChild(document.createElement("button")), (api) => api.getTriggerProps())
      const content = root.appendChild(document.createElement("div"))
      // Exit animations keep `hidden` in their own state, which clears a render after `open`
      bind(content, (api) => ({ ...api.getContentProps(), hidden: options.contentHidden || !api.open }))
      const list = content.appendChild(document.createElement("div"))
      bind(list, (api) => api.getListProps())
      for (const value of VALUES) {
        const item = list.appendChild(document.createElement("div"))
        bind(item, (api) => ({ ...api.getItemProps({ value }), hidden: value === options.hiddenItem }))
      }
      return { root, trigger: root.querySelector("button")! }
    },
  })
}

const press = (el: HTMLElement, key: string) =>
  el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }))

describe("@zag-js/menu highlight on open", () => {
  test.each([
    ["ArrowDown", "new"],
    ["ArrowUp", "save"],
  ])("%s highlights an item while the content is still hidden", async (key, value) => {
    const { act, api, trigger } = mountMenu({ contentHidden: true })
    await act(() => trigger.focus())
    await act(() => press(trigger, key))
    expect(api().open).toBe(true)
    expect(api().highlightedValue).toBe(value)
  })

  test("skips an item the page hides", async () => {
    const { act, api, trigger } = mountMenu({ hiddenItem: "new" })
    await act(() => trigger.focus())
    await act(() => press(trigger, "ArrowDown"))
    expect(api().highlightedValue).toBe("open")
  })
})
