"use client"

import { normalizeProps, useMachine } from "@zag-js/react"
import * as tagsInput from "@zag-js/tags-input"
import { XIcon } from "lucide-react"
import { useId, useState } from "react"
import "@styles/tags-input.css"

export default function Page() {
  const [inputValue, setInputValue] = useState("")

  const service = useMachine(tagsInput.machine, {
    id: useId(),
    defaultValue: ["React"],
    inputValue,
    // The owner refuses digits
    onInputValueChange: (details) => !/\d/.test(details.inputValue) && setInputValue(details.inputValue),
  })

  const api = tagsInput.connect(service, normalizeProps)

  return (
    <main className="tags-input">
      <div {...api.getRootProps()}>
        <label {...api.getLabelProps()}>Frameworks (no digits)</label>
        <div {...api.getControlProps()}>
          {api.value.map((value, index) => (
            <span key={index} {...api.getItemProps({ index, value })}>
              <div {...api.getItemPreviewProps({ index, value })}>
                <span {...api.getItemTextProps({ index, value })}>{value}</span>
                <button {...api.getItemRemoveTriggerProps({ index, value })}>
                  <XIcon />
                </button>
              </div>
              <input {...api.getItemInputProps({ index, value })} />
            </span>
          ))}
          <input {...api.getInputProps()} />
        </div>
        <input {...api.getHiddenInputProps()} />
      </div>
      <output>text: {JSON.stringify(inputValue)}</output>
    </main>
  )
}
