<script lang="ts">
  import * as carousel from "@zag-js/carousel"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import { carouselData } from "@zag-js/shared"
  import "@styles/carousel.css"

  let page = $state(0)
  let playing = $state(false)

  const id = $props.id()
  const service = useMachine(carousel.machine, () => ({
    id,
    count: carouselData.length,
    slidesPerPage: 2,
    spacing: "16px",
    allowMouseDrag: true,
    page,
    onPageChange: (details: carousel.PageChangeDetails) => {
      page = details.page
    },
    playing,
    onPlayingChange: (details: carousel.PlayingChangeDetails) => {
      playing = details.playing
    },
  }))

  const api = $derived(carousel.connect(service, normalizeProps))
</script>

<main>
  <div class="carousel">
    <div {...api.getRootProps()}>
      <div class="carousel-toolbar">
        <button onclick={() => (page = 0)}>First page</button>
        <button onclick={() => (page = 2)}>Last page</button>
        <button onclick={() => (playing = true)}>Start slideshow</button>
        <button onclick={() => (playing = false)}>Stop slideshow</button>
      </div>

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
        <button {...api.getAutoplayTriggerProps()}>{api.isPlaying ? "Stop" : "Play"}</button>
        <div {...api.getIndicatorGroupProps()}>
          {#each api.pageSnapPoints as _, index (index)}
            <button {...api.getIndicatorProps({ index })}></button>
          {/each}
        </div>
      </div>
    </div>
  </div>

  <output>Page {page + 1}, slideshow {playing ? "on" : "off"}</output>
</main>
