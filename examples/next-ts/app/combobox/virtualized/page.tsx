"use client"

import * as combobox from "@zag-js/combobox"
import { createFilter } from "@zag-js/utils/search"
import { mergeProps, normalizeProps, useMachine } from "@zag-js/react"
import { comboboxData } from "@zag-js/shared"
import { XIcon } from "lucide-react"
import { useId, useState } from "react"
import { useListVirtualizer } from "@/hooks/use-virtualizer"
import "@styles/combobox.css"

interface Item {
  code: string
  label: string
}

const { contains } = createFilter({ sensitivity: "base" })

export default function Page() {
  const [options, setOptions] = useState(comboboxData)

  const { virtualizer, ref } = useListVirtualizer({
    count: options.length,
    itemSize: 32,
    observeScrollElementSize: true,
  })

  const collection = combobox.collection({
    items: options,
    itemToValue: (item) => item.code,
    itemToString: (item) => item.label,
  })

  const service = useMachine(combobox.machine as combobox.Machine<Item>, {
    id: useId(),
    collection,
    scrollToIndexFn(details) {
      virtualizer.scrollToIndex(details.index, { align: details.immediate ? "center" : "auto" })
    },
    onOpenChange({ reason }) {
      // Typing opens the list already filtered
      if (reason !== "input-change") setOptions(comboboxData)
    },
    onInputValueChange({ inputValue }) {
      const filtered = comboboxData.filter((item) => contains(item.label, inputValue))
      setOptions(filtered.length > 0 ? filtered : comboboxData)
    },
  })

  const api = combobox.connect(service, normalizeProps)

  return (
    <main className="combobox">
      <div {...api.getRootProps()}>
        <label {...api.getLabelProps()}>Select country</label>
        <div {...api.getControlProps()}>
          <input data-testid="input" {...api.getInputProps()} />
          <button data-testid="trigger" {...api.getTriggerProps()}>
            ▼
          </button>
          <button {...api.getClearTriggerProps()}>
            <XIcon />
          </button>
        </div>
      </div>

      <div {...api.getPositionerProps()}>
        <div data-testid="combobox-content" {...api.getContentProps()}>
          <div {...mergeProps(virtualizer.getRootProps(), api.getListProps())} ref={ref}>
            <div {...virtualizer.getContentProps()}>
              {virtualizer.getVirtualItems().map((vi) => {
                const item = options[vi.index]
                // The count syncs before paint; skip rows from the previous one
                if (!item) return null
                return (
                  <div
                    data-testid={item.code}
                    key={item.code}
                    {...mergeProps(virtualizer.getItemProps(vi), api.getItemProps({ item }))}
                  >
                    <span>{item.label}</span>
                    <span {...api.getItemIndicatorProps({ item })}>✅</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
