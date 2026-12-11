<script setup lang="ts">
import * as imageCropper from "@zag-js/image-cropper"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/image-cropper.css"

// The parent refuses any zoom past 1.5x
const MAX_ZOOM = 1.5

const id = useId()
const zoom = ref(1)

const service = useMachine(
  imageCropper.machine,
  computed(() => ({
    id,
    zoom: zoom.value,
    onZoomChange(details: imageCropper.ZoomChangeDetails) {
      if (details.zoom <= MAX_ZOOM) zoom.value = details.zoom
    },
  })),
)

const api = computed(() => imageCropper.connect(service, normalizeProps))
</script>

<template>
  <main class="image-cropper">
    <div v-bind="api.getRootProps()">
      <div v-bind="api.getViewportProps()">
        <img
          src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=500&h=300&fit=crop"
          crossorigin="anonymous"
          v-bind="api.getImageProps()"
        />
        <div v-bind="api.getSelectionProps()">
          <div v-for="placement in imageCropper.placements" :key="placement" v-bind="api.getHandleProps({ placement })">
            <div />
          </div>
        </div>
      </div>
    </div>
    <div class="hstack">
      <button @click="api.zoomBy(0.2)">Zoom in</button>
      <button @click="zoom = 1">Reset zoom</button>
      <output data-testid="zoom-output">zoom: {{ zoom }}</output>
    </div>
  </main>

  <Toolbar>
    <StateVisualizer :state="service" :context="['zoom', 'offset', 'crop']" />
  </Toolbar>
</template>
