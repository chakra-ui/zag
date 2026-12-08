import * as splitter from "@zag-js/splitter"
import type { Scope } from "@zag-js/core"
import { blockedOf } from "../dom"
import { type AgentDescriptor, elementOf, elementsOf, inRange, oneOf, toNumber } from "./shared"

const parts = splitter.anatomy.build()

// The handle a change to a panel moves: the one after it, or before it for the last panel. A disabled one, which a
// person can't drag, is refused, like one beside a disabled panel.
function movable(api: splitter.Api, scope: Scope, id: string) {
  const panels = api.getPanels().map((panel) => String(panel.id))
  const index = panels.indexOf(id)
  const [before, after] = index === panels.length - 1 ? [panels[index - 1], id] : [id, panels[index + 1]]
  const handle = elementsOf(scope, parts.resizeTrigger).find((el) => el.dataset.id === `${before}:${after}`)
  if (handle && blockedOf(handle)) throw new Error(`The handle between ${before} and ${after} is disabled.`)
  return id
}

export const splitterAgent: AgentDescriptor<splitter.Api> = {
  kind: "splitter",
  machine: splitter.machine,
  connect: splitter.connect,
  element: (scope) => elementOf(scope, parts.root),
  // Each panel's share of the splitter, in percent.
  state: (api) => ({ sizes: api.getSizes() }),
  items: (api) => api.getPanels().map((panel) => ({ value: String(panel.id), label: String(panel.id) })),
  actions: {
    // A panel, then its size in percent.
    resize: ({ api, args, item, scope }) => {
      if (args.length !== 2) throw new Error('Takes a panel and its size, like ["a", 40].')
      api().resizePanel(movable(api(), scope, item(args[0]).value), inRange(toNumber(args[1]), 0, 100))
    },
    collapse: ({ api, args, item, scope }) => api().collapsePanel(movable(api(), scope, item(oneOf(args)).value)),
    expand: ({ api, args, item, scope }) => api().expandPanel(movable(api(), scope, item(oneOf(args)).value)),
  },
}
