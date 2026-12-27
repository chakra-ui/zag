import * as scrollPicker from "@zag-js/scroll-picker"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { createMemo, createSignal, createUniqueId, For } from "solid-js"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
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
  const [log, setLog] = createSignal<string[]>([])

  const service = useMachine(scrollPicker.machine, {
    id: createUniqueId(),
    collection: frameworks,
    defaultValue: "svelte",
    name: "framework",
    onValueChange(details) {
      setLog((log) => [`${details.value} (${details.reason ?? "none"})`, ...log].slice(0, 6))
    },
  })

  const hourService = useMachine(scrollPicker.machine, {
    id: createUniqueId(),
    collection: hours,
    defaultValue: "09",
  })

  const api = createMemo(() => scrollPicker.connect(service, normalizeProps))
  const hourApi = createMemo(() => scrollPicker.connect(hourService, normalizeProps))

  return (
    <>
      <main class="scroll-picker">
        <div class="scroll-picker-group">
          <div {...api().getRootProps()}>
            <label {...api().getLabelProps()}>Framework</label>
            <div {...api().getControlProps()}>
              <div {...api().getViewportProps()}>
                <For each={frameworks.items}>
                  {(item) => (
                    <div {...api().getItemProps({ item })}>
                      <span>{item.label}</span>
                    </div>
                  )}
                </For>
              </div>
              <div {...api().getIndicatorProps()} />
            </div>
            <input {...api().getHiddenInputProps()} />
          </div>

          <div {...hourApi().getRootProps()}>
            <label {...hourApi().getLabelProps()}>Hour</label>
            <div {...hourApi().getControlProps()}>
              <div {...hourApi().getViewportProps()}>
                <For each={hours.items}>
                  {(item) => (
                    <div {...hourApi().getItemProps({ item })}>
                      <span>{item}</span>
                    </div>
                  )}
                </For>
              </div>
              <div {...hourApi().getIndicatorProps()} />
            </div>
          </div>
        </div>

        <button onClick={() => api().setValue("react")}>Set to React</button>
      </main>

      <Toolbar viz>
        <StateVisualizer state={service} />
        <pre>{log().join("\n")}</pre>
      </Toolbar>
    </>
  )
}
