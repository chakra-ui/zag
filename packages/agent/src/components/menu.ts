import type { Scope } from "@zag-js/core"
import * as menu from "@zag-js/menu"
import { frames, nameOf, textOf } from "../dom"
import { AGENT, type AgentDescriptor, byId, oneOf, toBoolean } from "./shared"

const menuContent = (scope: Scope) => byId(scope, `${scope.id}:content`)
const menuItems = (scope: Scope) =>
  Array.from(menuContent(scope)?.querySelectorAll<HTMLElement>("[role^='menuitem']") ?? [])

export const menuAgent: AgentDescriptor<menu.Api> = {
  kind: "menu",
  machine: menu.machine,
  connect: menu.connect,
  // Its trigger, or for a menu that opens only from a context area, that area.
  element: (scope) => byId(scope, `${scope.id}:trigger`) ?? byId(scope, `${scope.id}:ctx-trigger`),
  // A context menu's area names nothing, so its content's label names it, even while it's closed.
  name: (scope) => {
    const trigger = byId(scope, `${scope.id}:trigger`)
    if (trigger) return nameOf(trigger, false)
    const content = menuContent(scope)
    return content?.getAttribute("aria-label") ?? (nameOf(content, false) || undefined)
  },
  state: (api) => ({ open: api.open }),
  items: (_api, scope) => menuItems(scope).map((el) => ({ value: el.dataset.value ?? textOf(el), label: textOf(el) })),
  actions: {
    // Opens the menu when it's closed, then picks the item, like a person would. Opening comes first, since a menu
    // may mount its items only while it's open.
    async press({ api, args, scope, item, press }) {
      if (!api().open) {
        api().setOpen(true, AGENT)
        await frames()
      }
      const wanted = item(oneOf(args))
      const el = menuItems(scope).find((candidate) => (candidate.dataset.value ?? textOf(candidate)) === wanted.value)
      if (!el) throw new Error(`${wanted.label} isn't in the menu.`)
      await press(el)
    },
    setOpen: ({ api, args }) => {
      const value = toBoolean(oneOf(args))
      api().setOpen(value, AGENT)
      return { key: "open", value }
    },
  },
}
