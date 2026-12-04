"use client"

import * as combobox from "@zag-js/combobox"
import { createFilter } from "@zag-js/utils/search"
import { normalizeProps, useMachine } from "@zag-js/react"
import { comboboxData } from "@zag-js/shared"
import { XIcon } from "lucide-react"
import { useId, useState } from "react"
import { serializeForm } from "@zag-js/dom-query/form"
import "@styles/combobox.css"

interface Item {
  code: string
  label: string
}

export default function Page() {
  const [options, setOptions] = useState(comboboxData)

  const collection = combobox.collection({
    items: options,
    itemToValue: (item) => item.code,
    itemToString: (item) => item.label,
  })

  const { contains } = createFilter({ sensitivity: "base" })

  const service = useMachine(combobox.machine as combobox.Machine<Item>, {
    id: useId(),
    collection,
    name: "country",
    onInputValueChange({ inputValue }) {
      const filtered = comboboxData.filter((item) => contains(item.label, inputValue))
      setOptions(filtered)
    },
    allowCustomValue: true,
  })

  const api = combobox.connect(service, normalizeProps)

  return (
    <main className="combobox">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const values = serializeForm(e.currentTarget)
          console.log(values.country)
        }}
      >
        <div {...api.getRootProps()}>
          <label {...api.getLabelProps()}>Select country</label>
          <div {...api.getControlProps()}>
            <input data-testid="input" {...api.getInputProps()} />
            <input {...api.getHiddenInputProps()} />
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
            {options.length > 0 && (
              <div {...api.getListProps()}>
                {options.map((item) => (
                  <div data-testid={item.code} key={item.code} {...api.getItemProps({ item })}>
                    <span {...api.getItemIndicatorProps({ item })}>✅</span>
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </form>
    </main>
  )
}
