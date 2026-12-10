import type { Scope } from "@zag-js/core"
import * as menu from "@zag-js/menu"
import { frames, nameOf, textOf } from "../dom"
import { AGENT, type AgentDescriptor, elementOf, oneOf, toBoolean } from "./shared"

const parts = menu.anatomy.build()

const menuContent = (scope: Scope) => elementOf(scope, parts.content)
const menuItems = (scope: Scope) =>
  Array.from(menuContent(scope)?.querySelectorAll<HTMLElement>("[role^='menuitem']") ?? [])

export const menuAgent: AgentDescriptor<menu.Api> = {
  kind: "menu",
  machine: menu.machine,
  connect: menu.connect,
  element: ({ scope }) => elementOf(scope, parts.trigger) ?? elementOf(scope, parts.contextTrigger),
  // A context menu's area names nothing, so its content's label does
  name: ({ scope }) => {
    const trigger = elementOf(scope, parts.trigger)
    // A trigger is a button, named by its text when it has no label
    if (trigger) return nameOf(trigger)
    const content = menuContent(scope)
    return content?.getAttribute("aria-label") ?? (nameOf(content, false) || undefined)
  },
  state: ({ api }) => ({ open: api.open }),
  items: ({ scope }) => menuItems(scope).map((el) => ({ value: el.dataset.value ?? textOf(el), label: textOf(el) })),
  actions: {
    // Opened first: a menu may mount its items only while open
    async press({ api, input, scope, item, press }) {
      if (!api().open) {
        api().setOpen(true, AGENT)
        await frames()
      }
      const wanted = item(oneOf(input))
      const el = menuItems(scope).find((candidate) => (candidate.dataset.value ?? textOf(candidate)) === wanted.value)
      if (!el) throw new Error(`${wanted.label} isn't in the menu.`)
      await press(el)
    },
    setOpen: ({ api, input }) => {
      const value = toBoolean(oneOf(input))
      api().setOpen(value, AGENT)
      return { key: "open", value }
    },
  },
}
