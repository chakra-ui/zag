<script lang="ts">
  import StateVisualizer from "#lib/components/state-visualizer.svelte"
  import Toolbar from "#lib/components/toolbar.svelte"
  import * as imageCropper from "@zag-js/image-cropper"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import "@styles/image-cropper.css"

  // The parent refuses any zoom past 1.5x
  const MAX_ZOOM = 1.5

  let zoom = $state(1)

  const id = $props.id()
  const service = useMachine(imageCropper.machine, () => ({
    id,
    zoom,
    onZoomChange(details: imageCropper.ZoomChangeDetails) {
      if (details.zoom <= MAX_ZOOM) zoom = details.zoom
    },
  }))

  const api = $derived(imageCropper.connect(service, normalizeProps))
</script>

<main class="image-cropper">
  <div {...api.getRootProps()}>
    <div {...api.getViewportProps()}>
      <img
        src={"https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=500&h=300&fit=crop"}
        crossorigin="anonymous"
        {...api.getImageProps()}
        alt="Cropper"
      />
      <div {...api.getSelectionProps()}>
        {#each imageCropper.placements as placement}
          <div {...api.getHandleProps({ placement })}>
            <div></div>
          </div>
        {/each}
      </div>
    </div>
  </div>
  <div class="hstack">
    <button onclick={() => api.zoomBy(0.2)}>Zoom in</button>
    <button onclick={() => (zoom = 1)}>Reset zoom</button>
    <output data-testid="zoom-output">zoom: {zoom}</output>
  </div>
</main>

<Toolbar>
  <StateVisualizer state={service} context={["zoom", "offset", "crop"]} />
</Toolbar>
