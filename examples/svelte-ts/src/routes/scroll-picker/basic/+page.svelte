<script lang="ts">
  import StateVisualizer from "#lib/components/state-visualizer.svelte"
  import Toolbar from "#lib/components/toolbar.svelte"
  import * as scrollPicker from "@zag-js/scroll-picker"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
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

  let log = $state<string[]>([])

  const id = $props.id()
  const service = useMachine(scrollPicker.machine, {
    id,
    collection: frameworks,
    defaultValue: "svelte",
    name: "framework",
    onValueChange(details) {
      log = [`${details.value} (${details.reason ?? "none"})`, ...log].slice(0, 6)
    },
  })

  const hourService = useMachine(scrollPicker.machine, {
    id: `${id}-hour`,
    collection: hours,
    defaultValue: "09",
  })

  const api = $derived(scrollPicker.connect(service, normalizeProps))
  const hourApi = $derived(scrollPicker.connect(hourService, normalizeProps))
</script>

<main class="scroll-picker">
  <div class="scroll-picker-group">
    <div {...api.getRootProps()}>
      <label {...api.getLabelProps()}>Framework</label>
      <div {...api.getControlProps()}>
        <div {...api.getViewportProps()}>
          {#each frameworks.items as item (item.value)}
            <div {...api.getItemProps({ item })}>
              <span>{item.label}</span>
            </div>
          {/each}
        </div>
        <div {...api.getIndicatorProps()}></div>
      </div>
      <input {...api.getHiddenInputProps()} />
    </div>

    <div {...hourApi.getRootProps()}>
      <label {...hourApi.getLabelProps()}>Hour</label>
      <div {...hourApi.getControlProps()}>
        <div {...hourApi.getViewportProps()}>
          {#each hours.items as item (item)}
            <div {...hourApi.getItemProps({ item })}>
              <span>{item}</span>
            </div>
          {/each}
        </div>
        <div {...hourApi.getIndicatorProps()}></div>
      </div>
    </div>
  </div>

  <button onclick={() => api.setValue("react")}>Set to React</button>
</main>

<Toolbar viz>
  <StateVisualizer state={service} />
  <pre>{log.join("\n")}</pre>
</Toolbar>
