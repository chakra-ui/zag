<script lang="ts">
  import Portal from "#lib/components/portal.svelte"
  import StateVisualizer from "#lib/components/state-visualizer.svelte"
  import Toolbar from "#lib/components/toolbar.svelte"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import * as tour from "@zag-js/tour"
  import { XIcon } from "lucide-svelte"
  import "@styles/tour.css"

  const nav: tour.StepAction[] = [
    { label: "Previous", action: "previous" },
    { label: "Next", action: "next" },
  ]

  const steps: tour.StepDetails[] = [
    {
      id: "default",
      type: "tooltip",
      target: () => document.querySelector<HTMLElement>("#default-target"),
      title: "Default",
      description: "No positioning: 10px from the target.",
      actions: [{ label: "Next", action: "next" }],
    },
    {
      id: "offset",
      type: "tooltip",
      target: () => document.querySelector<HTMLElement>("#offset-target"),
      title: "Offset",
      description: "positioning: { offset: { mainAxis: 40 } }",
      positioning: { offset: { mainAxis: 40 } },
      actions: nav,
    },
    {
      id: "boundary",
      type: "tooltip",
      target: () => document.querySelector<HTMLElement>("#boundary-target"),
      title: "Boundary",
      description: "positioning: { boundary: container, overflowPadding: 16 }",
      positioning: {
        boundary: () => document.querySelector<HTMLElement>("#boundary")!,
        overflowPadding: 16,
      },
      actions: [
        { label: "Previous", action: "previous" },
        { label: "Done", action: "dismiss" },
      ],
    },
  ]

  const id = $props.id()
  const service = useMachine(tour.machine, { id, steps })

  const api = $derived(tour.connect(service, normalizeProps))
</script>

<main class="tour">
  <div>
    <button onclick={() => api.start()}>Start Tour</button>
    <div class="positioning__container">
      <button id="default-target">Default</button>
      <button id="offset-target">Offset</button>
      <div id="boundary" class="tour__boundary">
        <button id="boundary-target">Boundary</button>
      </div>
    </div>
  </div>

  {#if api.step && api.open}
    <Portal>
      {#if api.step.backdrop}
        <div {...api.getBackdropProps()}></div>
      {/if}
      <div {...api.getSpotlightProps()}></div>
      <div {...api.getPositionerProps()}>
        <div {...api.getContentProps()}>
          {#if api.step.arrow}
            <div {...api.getArrowProps()}>
              <div {...api.getArrowTipProps()}></div>
            </div>
          {/if}

          <p {...api.getTitleProps()}>{api.step.title}</p>
          <div {...api.getDescriptionProps()}>{api.step.description}</div>
          <div {...api.getProgressTextProps()}>{api.getProgressText()}</div>

          {#if api.step.actions}
            <div class="tour button__group">
              {#each api.step.actions as action (action.label)}
                <button {...api.getActionTriggerProps({ action })}>{action.label}</button>
              {/each}
            </div>
          {/if}

          <button {...api.getCloseTriggerProps()}>
            <XIcon />
          </button>
        </div>
      </div>
    </Portal>
  {/if}
</main>

<Toolbar viz>
  <StateVisualizer state={service} omit={["steps"]} />
</Toolbar>
