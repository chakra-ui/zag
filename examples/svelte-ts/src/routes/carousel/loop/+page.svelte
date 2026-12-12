<script lang="ts">
  import StateVisualizer from "#lib/components/state-visualizer.svelte"
  import Toolbar from "#lib/components/toolbar.svelte"
  import { useControls } from "#lib/use-controls.svelte.ts"
  import * as carousel from "@zag-js/carousel"
  import { carouselControls, carouselData } from "@zag-js/shared"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import { ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon } from "lucide-svelte"
  import "@styles/carousel.css"

  const controls = useControls(carouselControls)

  const id = $props.id()
  const machineProps = controls.mergeProps<carousel.Props>({
    id,
    spacing: "16px",
    slidesPerPage: 2,
    count: carouselData.length,
    allowMouseDrag: true,
  })

  // Looping is always on here, whatever the control says
  const service = useMachine(carousel.machine, () => ({ ...machineProps(), loop: true }))

  const api = $derived(carousel.connect(service, normalizeProps))
</script>

{#snippet slide(index: number)}
  <img src={carouselData[index]} alt="" />
  <span class="carousel-slide-number">{index + 1}</span>
{/snippet}

<main>
  <div class="carousel">
    <div {...api.getRootProps()}>
      <div {...api.getControlProps()}>
        <button {...api.getPreviousTriggerProps()}><ChevronLeftIcon /></button>
        <div {...api.getItemGroupProps()}>
          {#each api.getClones({ type: "before" }) as index (`before-${index}`)}
            <div {...api.getItemCloneProps({ index })} class="carousel-photo">
              {@render slide(index)}
            </div>
          {/each}
          {#each carouselData as image, index (image)}
            <div {...api.getItemProps({ index })} class="carousel-photo">
              {@render slide(index)}
            </div>
          {/each}
          {#each api.getClones({ type: "after" }) as index (`after-${index}`)}
            <div {...api.getItemCloneProps({ index })} class="carousel-photo">
              {@render slide(index)}
            </div>
          {/each}
        </div>
        <button {...api.getNextTriggerProps()}><ChevronRightIcon /></button>
      </div>

      <div class="carousel-footer">
        <button {...api.getAutoplayTriggerProps()}>
          {#if api.isPlaying}<PauseIcon />{:else}<PlayIcon />{/if}
          <span class="sr-only">{api.isPlaying ? "Stop" : "Play"}</span>
        </button>
        <div {...api.getIndicatorGroupProps()}>
          {#each api.pageSnapPoints as _, index}
            <button {...api.getIndicatorProps({ index })}></button>
          {/each}
        </div>
        <span {...api.getProgressTextProps()}>{api.getProgressText()}</span>
      </div>
    </div>
  </div>
</main>

<Toolbar {controls}>
  <StateVisualizer state={service} omit={["translations"]} />
</Toolbar>
