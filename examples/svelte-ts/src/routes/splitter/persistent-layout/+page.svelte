<script lang="ts">
  import * as splitter from "@zag-js/splitter"
  import { normalizeProps, useMachine, useSyncExternalStore } from "@zag-js/svelte"
  import "@styles/splitter.css"
  import { layouts } from "./layouts"

  const { data } = $props()

  // The server's value during hydration, then the cookie
  const saved = useSyncExternalStore(layouts.subscribe, layouts.get, () => data.initial)

  let showInspector = $state(true)

  const panels = $derived(
    [
      { id: "nav", minSize: 20 },
      { id: "content", minSize: 30 },
      showInspector && { id: "inspector", minSize: 20 },
    ].filter(Boolean) as splitter.PanelData[],
  )

  const layout = $derived(splitter.layout(panels))

  const id = $props.id()
  const service = useMachine(splitter.machine, () => ({
    id,
    panels,
    defaultSize: saved()[layout],
    onResizeEnd: (details: splitter.ResizeEndDetails) => layouts.set({ ...layouts.get(), [layout]: details.size }),
  }))

  const api = $derived(splitter.connect(service, normalizeProps))
</script>

<main class="splitter">
  <pre>{JSON.stringify(api.getSizes())}</pre>
  <button onclick={() => (showInspector = !showInspector)}>
    {showInspector ? "Hide Inspector" : "Show Inspector"}
  </button>

  <div {...api.getRootProps()}>
    <div {...api.getPanelProps({ id: "nav" })}>
      <p>Nav</p>
    </div>
    <div {...api.getResizeTriggerProps({ id: "nav:content" })}></div>
    <div {...api.getPanelProps({ id: "content" })}>
      <p>Content</p>
    </div>
    {#if showInspector}
      <div {...api.getResizeTriggerProps({ id: "content:inspector" })}></div>
      <div {...api.getPanelProps({ id: "inspector" })}>
        <p>Inspector</p>
      </div>
    {/if}
  </div>
</main>
