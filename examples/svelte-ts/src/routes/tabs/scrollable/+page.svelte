<script lang="ts">
  import StateVisualizer from "#lib/components/state-visualizer.svelte"
  import Toolbar from "#lib/components/toolbar.svelte"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import * as tabs from "@zag-js/tabs"
  import "@styles/tabs.css"

  const items = [
    "Overview",
    "Activity",
    "Members",
    "Projects",
    "Billing",
    "Usage",
    "Integrations",
    "Security",
    "Notifications",
    "Webhooks",
    "Audit log",
    "Settings",
  ]

  const id = $props.id()
  const service = useMachine(tabs.machine, {
    id,
    defaultValue: "Settings",
  })

  const api = $derived(tabs.connect(service, normalizeProps))
</script>

<main class="tabs">
  <div {...api.getRootProps()}>
    <div {...api.getIndicatorProps()}></div>
    <div data-scrollable="" {...api.getListProps()}>
      {#each items as item}
        <button {...api.getTriggerProps({ value: item })}>{item}</button>
      {/each}
    </div>

    {#each items as item}
      <div {...api.getContentProps({ value: item })}>
        <p>{item} panel</p>
      </div>
    {/each}
  </div>

  <div class="tabs-actions">
    <button onclick={() => api.setValue("Overview")}>Select Overview</button>
    <button onclick={() => api.setValue("Settings")}>Select Settings</button>
  </div>
</main>

<Toolbar>
  <StateVisualizer state={service} />
</Toolbar>
