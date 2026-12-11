<script setup lang="ts">
import * as imageCropper from "@zag-js/image-cropper"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/image-cropper.css"

const id = useId()
const zoom = ref(1)

const service = useMachine(
  imageCropper.machine,
  computed(() => ({
    id,
    zoom: zoom.value,
    onZoomChange(details: imageCropper.ZoomChangeDetails) {
      zoom.value = details.zoom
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
      <button @click="zoom = 1">1x</button>
      <button @click="zoom = 2">2x</button>
      <button @click="zoom = 10">10x</button>
      <output data-testid="zoom-output">zoom: {{ zoom }}</output>
    </div>
  </main>

  <Toolbar>
    <StateVisualizer :state="service" :context="['zoom', 'offset', 'crop']" />
  </Toolbar>
</template>
