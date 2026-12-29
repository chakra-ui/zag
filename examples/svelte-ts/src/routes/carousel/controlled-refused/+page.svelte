<script lang="ts">
  import * as carousel from "@zag-js/carousel"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import { carouselData } from "@zag-js/shared"
  import "@styles/carousel.css"

  let page = $state(0)

  const id = $props.id()
  const service = useMachine(carousel.machine, () => ({
    id,
    count: carouselData.length,
    allowMouseDrag: true,
    page,
    // The rest is for members: the owner refuses anything past the second page
    onPageChange: (details: carousel.PageChangeDetails) => {
      if (details.page <= 1) page = details.page
    },
  }))

  const api = $derived(carousel.connect(service, normalizeProps))
</script>

<main>
  <div class="carousel">
    <div {...api.getRootProps()}>
      <div {...api.getControlProps()}>
        <button {...api.getPreviousTriggerProps()}>Previous</button>
        <div {...api.getViewportProps()}>
          {#each carouselData as image, index (index)}
            <div {...api.getItemProps({ index })} class="carousel-photo">
              <img src={image} alt="" />
            </div>
          {/each}
        </div>
        <button {...api.getNextTriggerProps()}>Next</button>
      </div>
      <div class="carousel-footer">
        <div {...api.getIndicatorGroupProps()}>
          {#each api.pageSnapPoints as _, index (index)}
            <button {...api.getIndicatorProps({ index })}></button>
          {/each}
        </div>
        <span {...api.getProgressTextProps()}>{api.getProgressText()}</span>
      </div>
    </div>
  </div>
</main>
