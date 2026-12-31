"use client"

import * as combobox from "@zag-js/combobox"
import { contains } from "@zag-js/dom-query"
import { createFilter } from "@zag-js/utils/search"
import { mergeProps, normalizeProps, useMachine } from "@zag-js/react"
import { comboboxData } from "@zag-js/shared"
import * as tagsInput from "@zag-js/tags-input"
import { useId, useRef, useState } from "react"
import "@styles/combobox.css"
import "@styles/tags-input.css"

const { contains: matchContains } = createFilter({ sensitivity: "base" })

export default function Page() {
  // id composition for tags input and combobox
  const ids = {
    root: useId(),
    input: useId(),
    control: useId(),
  }

  const contentRef = useRef<HTMLDivElement>(null)

  /* -----------------------------------------------------------------------------
   * Combobox
   * -----------------------------------------------------------------------------*/

  const [options, setOptions] = useState(comboboxData)
  const [value, setValue] = useState<string[]>([])

  const collection = combobox.collection({
    items: options,
    itemToValue: (item) => item.code,
    itemToString: (item) => item.label,
  })

  const service = useMachine(combobox.machine, {
    id: useId(),
    collection,
    ids: ids,
    allowCustomValue: true,
    multiple: true,
    selectionBehavior: "clear",
    value,
    onOpenChange({ reason }) {
      // Typing opens the list already filtered
      if (reason !== "input-change") setOptions(comboboxData.filter((item) => !value.includes(item.code)))
    },
    onInputValueChange({ inputValue }) {
      const result = comboboxData.filter((item) => matchContains(item.label, inputValue))
      setOptions(result)
    },
    onValueChange(details) {
      // sync tags input value and options
      queueMicrotask(() => {
        setValue(details.value)
        setOptions((curr) => curr.filter((item) => !details.value.includes(item.code)))
        contentRef.current?.scrollTo(0, 0)
      })
    },
  })

  const comboboxApi = combobox.connect(service, normalizeProps)

  /* -----------------------------------------------------------------------------
   * Tags Input
   * -----------------------------------------------------------------------------*/

  const tagService = useMachine(tagsInput.machine, {
    id: useId(),
    ids: ids,
    editable: false,
    addOnPaste: false,
    onInteractOutside(details) {
      if (contains(contentRef.current, details.target)) details.preventDefault()
    },
    inputValue: comboboxApi.inputValue,
    value: value,
    onValueChange(details) {
      setValue(details.value)
    },
    onInputValueChange({ inputValue }) {
      comboboxApi.setInputValue(inputValue)
    },
  })

  const tagApi = tagsInput.connect(tagService, normalizeProps)

  /* -----------------------------------------------------------------------------
   * Render
   * -----------------------------------------------------------------------------*/

  return (
    <main className="combobox">
      <div {...mergeProps(comboboxApi.getRootProps(), tagApi.getRootProps())}>
        <label {...comboboxApi.getLabelProps()}>Select country</label>

        <div {...mergeProps(comboboxApi.getControlProps(), tagApi.getControlProps())}>
          {tagApi.value.map((value, index) => (
            <span key={value} {...tagApi.getItemProps({ index, value })}>
              <div {...tagApi.getItemPreviewProps({ index, value })}>
                <span {...tagApi.getItemTextProps({ index, value })}>{value} </span>
                <button {...tagApi.getItemRemoveTriggerProps({ index, value })}>&#x2715;</button>
              </div>
              <input {...tagApi.getItemInputProps({ index, value })} />
            </span>
          ))}

          <input
            data-testid="input"
            placeholder="add tag"
            {...mergeProps(comboboxApi.getInputProps(), tagApi.getInputProps(), {
              onKeyDown(event) {
                // extra logic to add tag on Enter key
                if (event.key === "Enter" && options.length === 0) {
                  tagApi.addValue(comboboxApi.inputValue)
                }
              },
            })}
          />
        </div>
      </div>

      <div {...comboboxApi.getPositionerProps()}>
        <div data-testid="combobox-content" {...comboboxApi.getContentProps()}>
          {options.length > 0 && (
            <div {...comboboxApi.getListProps()} ref={contentRef}>
              {options.map((item) => (
                <div data-testid={item.code} key={item.code} {...comboboxApi.getItemProps({ item })}>
                  {item.label}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
