<script lang="ts">
  import * as meter from "@zag-js/meter"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import "@styles/meter.css"

  const id = $props.id()
  let value = $state(10)

  const service = useMachine(meter.machine, (): meter.Props => ({
    id,
    min: -20,
    max: 40,
    low: 0,
    high: 25,
    optimum: 18,
    value,
    formatOptions: { style: "unit", unit: "celsius" },
  }))

  const api = $derived(meter.connect(service, normalizeProps))

  const diskService = useMachine(meter.machine, { id: `${id}-disk`, value: 30 })
  const disk = $derived(meter.connect(diskService, normalizeProps))
</script>

<main class="meter">
  <div {...api.getRootProps()}>
    <div style="display: flex; justify-content: space-between; align-items: baseline">
      <span {...api.getLabelProps()}>Temperature</span>
      <span {...api.getValueTextProps()}>{api.valueAsString} · {api.percentAsString}</span>
    </div>
    <div {...api.getTrackProps()}>
      <div {...api.getIndicatorProps()}></div>
    </div>
  </div>

  <div class="meter-actions">
    <button type="button" onclick={() => (value = -30)}>Set -30</button>
    <button type="button" onclick={() => (value = 18)}>Set 18</button>
    <button type="button" onclick={() => (value = 50)}>Set 50</button>
  </div>

  <div {...disk.getRootProps()} aria-label="Disk usage">
    <div {...disk.getTrackProps()}>
      <div {...disk.getIndicatorProps()}></div>
    </div>
  </div>
</main>
