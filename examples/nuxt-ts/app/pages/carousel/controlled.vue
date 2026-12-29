<script setup lang="ts">
import * as carousel from "@zag-js/carousel"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { carouselData } from "@zag-js/shared"
import "@styles/carousel.css"

const id = useId()
const page = ref(0)
const playing = ref(false)

const service = useMachine(
  carousel.machine,
  computed<carousel.Props>(() => ({
    id,
    count: carouselData.length,
    slidesPerPage: 2,
    spacing: "16px",
    allowMouseDrag: true,
    page: page.value,
    onPageChange: (details) => {
      page.value = details.page
    },
    playing: playing.value,
    onPlayingChange: (details) => {
      playing.value = details.playing
    },
  })),
)

const api = computed(() => carousel.connect(service, normalizeProps))
</script>

<template>
  <main>
    <div class="carousel">
      <div v-bind="api.getRootProps()">
        <div class="carousel-toolbar">
          <button @click="page = 0">First page</button>
          <button @click="page = 2">Last page</button>
          <button @click="playing = true">Start slideshow</button>
          <button @click="playing = false">Stop slideshow</button>
        </div>

        <div v-bind="api.getControlProps()">
          <button v-bind="api.getPreviousTriggerProps()">Previous</button>
          <div v-bind="api.getViewportProps()">
            <div
              v-for="(image, index) in carouselData"
              :key="index"
              v-bind="api.getItemProps({ index })"
              class="carousel-photo"
            >
              <img :src="image" alt="" />
            </div>
          </div>
          <button v-bind="api.getNextTriggerProps()">Next</button>
        </div>
        <div class="carousel-footer">
          <button v-bind="api.getAutoplayTriggerProps()">{{ api.isPlaying ? "Stop" : "Play" }}</button>
          <div v-bind="api.getIndicatorGroupProps()">
            <button v-for="(_, index) in api.pageSnapPoints" :key="index" v-bind="api.getIndicatorProps({ index })" />
          </div>
        </div>
      </div>
    </div>

    <output>Page {{ page + 1 }}, slideshow {{ playing ? "on" : "off" }}</output>
  </main>
</template>
