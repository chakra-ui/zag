import * as combobox from "@zag-js/combobox"
import { createFilter } from "@zag-js/utils/search"
import { mergeProps, normalizeProps, useMachine } from "@zag-js/preact"
import { comboboxData } from "@zag-js/shared"
import { XIcon } from "lucide-preact"
import { useId, useMemo, useRef, useState } from "preact/hooks"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
import { useControls } from "../../hooks/use-controls"
import "@styles/combobox.css"

interface Item {
  code: string
  label: string
}

const { contains } = createFilter({ sensitivity: "base" })

export default function Page() {
  const controls = useControls({
    removeSelected: {
      type: "boolean",
      defaultValue: false,
    },
  })

  const [options, setOptions] = useState(comboboxData)
  const selectedValue = useRef<string[]>([])

  const removeSelected = controls.context.removeSelected

  const items = useMemo(() => {
    return removeSelected ? options.filter((item) => !selectedValue.current.includes(item.code)) : options
  }, [options, selectedValue.current, removeSelected])

  const collection = combobox.collection({
    items,
    itemToValue: (item) => item.code,
    itemToString: (item) => item.label,
  })

  const service = useMachine(combobox.machine as combobox.Machine<Item>, {
    id: useId(),
    collection,
    onInputValueChange({ inputValue }) {
      const filtered = comboboxData.filter((item) => contains(item.label, inputValue))
      setOptions(filtered.length > 0 ? filtered : comboboxData)
    },
    multiple: true,
    name: "countries",
    onValueChange({ value }) {
      selectedValue.current = value
    },
  })

  const api = combobox.connect(service, normalizeProps)

  return (
    <>
      <main className="combobox">
        <div>
          <b>{service.state.get()}</b>
          <b> / {api.highlightedValue || "-"}</b>
          <pre data-testid="value-text">{api.valueAsString}</pre>
          <div {...api.getRootProps()}>
            <label {...api.getLabelProps()}>Select country</label>
            <div {...api.getControlProps()}>
              <input data-testid="input" {...api.getInputProps()} />
              <input {...api.getHiddenInputProps()} />
              {api.value.map((value) => (
                <input key={value} {...api.getHiddenInputProps({ value })} />
              ))}
              <button
                data-testid="trigger"
                {...mergeProps(api.getTriggerProps(), {
                  onClick: () => setOptions(comboboxData),
                })}
              >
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
        </div>
      </main>

      <Toolbar controls={controls.ui}>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
