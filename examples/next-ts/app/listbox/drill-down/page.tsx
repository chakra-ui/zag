"use client"

import * as listbox from "@zag-js/listbox"
import * as popover from "@zag-js/popover"
import { mergeProps, normalizeProps, Portal, useMachine } from "@zag-js/react"
import { locationData, type LocationNode } from "@zag-js/shared"
import { ChevronLeftIcon, ChevronRightIcon, ChevronsUpDownIcon } from "lucide-react"
import { useId, useState, type KeyboardEvent } from "react"
import "@styles/listbox.css"
import "@styles/popover.css"
import "@styles/listbox-drill-down.css"

export default function Page() {
  // The branches the user has opened, and the path of the picked item
  const [path, setPath] = useState<LocationNode[]>([])
  const [selected, setSelected] = useState<LocationNode[]>([])
  const [highlightedValue, setHighlightedValue] = useState<string | null>(null)

  const parent = path.at(-1)
  const items = parent?.children ?? locationData

  const popoverService = useMachine(popover.machine, {
    id: useId(),
    initialFocusEl: () => document.querySelector<HTMLElement>("[data-popover-content] [data-listbox-list]"),
    onOpenChange({ open }) {
      if (!open) return
      setPath(selected.slice(0, -1))
      setHighlightedValue(selected.at(-1)?.value ?? locationData[0].value)
    },
  })
  const popoverApi = popover.connect(popoverService, normalizeProps)

  const goForward = (node: LocationNode) => {
    if (!node.children) return
    setPath([...path, node])
    setHighlightedValue(node.children[0].value)
  }

  const goBack = () => {
    if (!parent) return
    setPath(path.slice(0, -1))
    setHighlightedValue(parent.value)
  }

  const listboxService = useMachine(listbox.machine as listbox.Machine<LocationNode>, {
    id: useId(),
    collection: listbox.collection({ items }),
    value: selected.map((node) => node.value),
    highlightedValue,
    onHighlightChange: (details) => setHighlightedValue(details.highlightedValue),
    deselectable: true,
    onValueChange({ value }) {
      const node = items.find((item) => value.includes(item.value))
      if (node?.children) return goForward(node)
      // Empty when the user picks the selected item again: keep it and close
      if (node) setSelected([...path, node])
      popoverApi.setOpen(false)
    },
  })
  const listboxApi = listbox.connect(listboxService, normalizeProps)

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight" && listboxApi.highlightedItem) goForward(listboxApi.highlightedItem)
    if (event.key === "ArrowLeft") goBack()
  }

  return (
    <main className="listbox">
      <button {...popoverApi.getTriggerProps()}>
        {selected.map((node) => node.label).join(" / ") || "Select a location"}
        <ChevronsUpDownIcon size={16} />
      </button>

      <Portal>
        <div {...popoverApi.getPositionerProps()}>
          <div className="listbox-drill-down" {...popoverApi.getContentProps()}>
            <div className="listbox-drill-down-header">
              {parent && (
                <button
                  type="button"
                  aria-label="Back"
                  onClick={() => {
                    goBack()
                    listboxApi.focus()
                  }}
                >
                  <ChevronLeftIcon size={16} />
                </button>
              )}
              <label {...listboxApi.getLabelProps()}>{parent?.label ?? "Location"}</label>
            </div>

            <div {...listboxApi.getRootProps()}>
              <div {...listboxApi.getContentProps()}>
                <ul {...mergeProps(listboxApi.getListProps(), { onKeyDown })}>
                  {items.map((item) => (
                    <li key={item.value} {...listboxApi.getItemProps({ item })}>
                      <span {...listboxApi.getItemTextProps({ item })}>{item.label}</span>
                      <span {...listboxApi.getItemIndicatorProps({ item })}>✓</span>
                      {item.children && <ChevronRightIcon size={16} />}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </Portal>
    </main>
  )
}
