<script setup lang="ts">
import * as scrollArea from "@zag-js/scroll-area"
import { mergeProps, normalizeProps, useMachine } from "@zag-js/vue"
import { computed, useId } from "vue"

const service = useMachine(scrollArea.machine, { id: useId() })
const api = computed(() => scrollArea.connect(service, normalizeProps))
</script>

<template>
  <main class="scroll-area">
    <div v-bind="api.getRootProps()">
      <div v-bind="api.getViewportProps()">
        <div v-bind="mergeProps(api.getContentProps(), { style: { minWidth: '800px' } })">
          <div v-for="i in 100" :key="i">{{ i }}</div>
        </div>
      </div>
      <div v-if="api.hasOverflowY" v-bind="api.getScrollbarProps({ orientation: 'vertical' })">
        <div v-bind="api.getThumbProps({ orientation: 'vertical' })" />
      </div>
      <div v-if="api.hasOverflowX" v-bind="api.getScrollbarProps({ orientation: 'horizontal' })">
        <div v-bind="api.getThumbProps({ orientation: 'horizontal' })" />
      </div>
    </div>
  </main>

  <Toolbar>
    <StateVisualizer :state="service" />
  </Toolbar>
</template>
