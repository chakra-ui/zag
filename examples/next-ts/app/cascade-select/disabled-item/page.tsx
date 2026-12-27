"use client"

import * as cascadeSelect from "@zag-js/cascade-select"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import "@styles/cascade-select.css"

const rootNode = {
  label: "World",
  value: "world",
  children: [
    {
      label: "Africa",
      value: "africa",
      children: [
        { label: "Kenya", value: "kenya" },
        { label: "Ghana", value: "ghana" },
      ],
    },
    { label: "Asia", value: "asia", children: [{ label: "Japan", value: "japan" }] },
  ],
}

export default function Page() {
  // Ghana is unavailable from the start, Kenya becomes unavailable while it's highlighted
  const [unavailable, setUnavailable] = useState(["ghana"])

  const collection = cascadeSelect.collection({
    rootNode,
    isNodeDisabled: (node) => unavailable.includes(node.value),
  })

  const service = useMachine(cascadeSelect.machine, {
    id: useId(),
    collection,
    defaultValue: [["africa", "ghana"]],
    onHighlightChange({ highlightedValue }) {
      if (highlightedValue.includes("kenya")) setUnavailable(["ghana", "kenya"])
    },
  })

  const api = cascadeSelect.connect(service, normalizeProps)

  const root = { indexPath: [] as number[], value: [] as string[], item: collection.rootNode }
  const { highlightedChild, highlightedIndex } = api.getItemState(root)
  const lists = highlightedChild
    ? [root, { indexPath: [highlightedIndex], value: [highlightedChild.value], item: highlightedChild }]
    : [root]

  return (
    <main className="cascade-select">
      <div {...api.getRootProps()}>
        <label {...api.getLabelProps()}>Location</label>
        <div {...api.getControlProps()}>
          <button {...api.getTriggerProps()}>
            <span {...api.getValueTextProps()}>{api.valueAsString || "Select a location"}</span>
            <span {...api.getIndicatorProps()}>▼</span>
          </button>
        </div>
        <Portal>
          <div {...api.getPositionerProps()}>
            <div {...api.getContentProps()}>
              {lists.map((list) => (
                <ul key={list.indexPath.length} {...api.getListProps(list)}>
                  {collection.getNodeChildren(list.item).map((item, index) => {
                    const itemProps = {
                      indexPath: [...list.indexPath, index],
                      value: [...list.value, item.value],
                      item,
                    }
                    return (
                      <li key={item.value} {...api.getItemProps(itemProps)}>
                        <span {...api.getItemTextProps(itemProps)}>{item.label}</span>
                        <span {...api.getItemIndicatorProps(itemProps)}>✓</span>
                      </li>
                    )
                  })}
                </ul>
              ))}
            </div>
          </div>
        </Portal>
      </div>
    </main>
  )
}
