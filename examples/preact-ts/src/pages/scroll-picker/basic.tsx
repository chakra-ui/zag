import { normalizeProps, useMachine } from "@zag-js/preact"
import * as scrollPicker from "@zag-js/scroll-picker"
import { useId, useState } from "preact/hooks"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
import "@styles/scroll-picker.css"

const frameworks = scrollPicker.collection({
  items: [
    { value: "react", label: "React" },
    { value: "vue", label: "Vue" },
    { value: "svelte", label: "Svelte" },
    { value: "solid", label: "Solid" },
    { value: "angular", label: "Angular", disabled: true },
    { value: "preact", label: "Preact" },
    { value: "lit", label: "Lit" },
  ],
  isItemDisabled: (item) => !!item.disabled,
})

const hours = scrollPicker.collection({
  items: Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0")),
})

export default function Page() {
  const [log, setLog] = useState<string[]>([])

  const service = useMachine(scrollPicker.machine, {
    id: useId(),
    collection: frameworks,
    defaultValue: "svelte",
    name: "framework",
    onValueChange(details) {
      setLog((log) => [`${details.value} (${details.reason ?? "none"})`, ...log].slice(0, 6))
    },
  })

  const hourService = useMachine(scrollPicker.machine, {
    id: useId(),
    collection: hours,
    defaultValue: "09",
  })

  const api = scrollPicker.connect(service, normalizeProps)
  const hourApi = scrollPicker.connect(hourService, normalizeProps)

  return (
    <>
      <main className="scroll-picker">
        <div className="scroll-picker-group">
          <div {...api.getRootProps()}>
            <label {...api.getLabelProps()}>Framework</label>
            <div {...api.getControlProps()}>
              <div {...api.getViewportProps()}>
                {api.collection.items.map((item) => (
                  <div key={api.collection.getItemValue(item)} {...api.getItemProps({ item })}>
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>
              <div {...api.getIndicatorProps()} />
            </div>
            <input {...api.getHiddenInputProps()} />
          </div>

          <div {...hourApi.getRootProps()}>
            <label {...hourApi.getLabelProps()}>Hour</label>
            <div {...hourApi.getControlProps()}>
              <div {...hourApi.getViewportProps()}>
                {hourApi.collection.items.map((item) => (
                  <div key={hourApi.collection.getItemValue(item)} {...hourApi.getItemProps({ item })}>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
              <div {...hourApi.getIndicatorProps()} />
            </div>
          </div>
        </div>

        <button onClick={() => api.setValue("react")}>Set to React</button>
      </main>

      <Toolbar viz>
        <StateVisualizer state={service} />
        <pre>{log.join("\n")}</pre>
      </Toolbar>
    </>
  )
}
