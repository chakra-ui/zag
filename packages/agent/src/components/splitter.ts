import * as splitter from "@zag-js/splitter"
import type { Scope } from "@zag-js/core"
import { blockedOf } from "../dom"
import { type AgentDescriptor, elementOf, elementsOf, inRange, oneOf, toNumber } from "./shared"

const parts = splitter.anatomy.build()

// The handle after the panel, or before it for the last one; a disabled one is refused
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
  element: ({ scope }) => elementOf(scope, parts.root),
  // Each panel's size in percent
  state: ({ api }) => ({ sizes: api.getSizes() }),
  items: ({ api }) => api.getPanels().map((panel) => ({ value: String(panel.id), label: String(panel.id) })),
  actions: {
    resize: ({ api, input, item, scope }) => {
      const { panel, size } = (input ?? {}) as { panel?: unknown; size?: unknown }
      if (panel === undefined || size === undefined) {
        throw new Error('Takes a panel and its size, like { "panel": "a", "size": 40 }.')
      }
      api().resizePanel(movable(api(), scope, item(panel).value), inRange(toNumber(size), 0, 100))
    },
    collapse: ({ api, input, item, scope }) => api().collapsePanel(movable(api(), scope, item(oneOf(input)).value)),
    expand: ({ api, input, item, scope }) => api().expandPanel(movable(api(), scope, item(oneOf(input)).value)),
  },
}
