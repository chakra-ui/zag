<script setup lang="ts">
import * as carousel from "@zag-js/carousel"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { carouselData } from "@zag-js/shared"
import "@styles/carousel.css"

const id = useId()
const page = ref(0)

const service = useMachine(
  carousel.machine,
  computed<carousel.Props>(() => ({
    id,
    count: carouselData.length,
    allowMouseDrag: true,
    page: page.value,
    // The rest is for members: the owner refuses anything past the second page
    onPageChange: (details) => {
      if (details.page <= 1) page.value = details.page
    },
  })),
)

const api = computed(() => carousel.connect(service, normalizeProps))
</script>

<template>
  <main>
    <div class="carousel">
      <div v-bind="api.getRootProps()">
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
          <div v-bind="api.getIndicatorGroupProps()">
            <button v-for="(_, index) in api.pageSnapPoints" :key="index" v-bind="api.getIndicatorProps({ index })" />
          </div>
          <span v-bind="api.getProgressTextProps()">{{ api.getProgressText() }}</span>
        </div>
      </div>
    </div>
  </main>
</template>
