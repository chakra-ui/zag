<script setup lang="ts">
import { createPatternMask, trackInputMask } from "@zag-js/dom-query/mask"
import { onMounted, onUnmounted, ref } from "vue"

const mask = createPatternMask("(999) 999-9999")

const inputRef = ref<HTMLInputElement | null>(null)
const rawValue = ref("")
let cleanup: VoidFunction | undefined

onMounted(() => {
  cleanup = trackInputMask(inputRef.value, {
    mask,
    onValueChange: (details) => (rawValue.value = details.rawValue),
  })
})

onUnmounted(() => {
  cleanup?.()
})
</script>

<template>
  <main>
    <label>
      Phone
      <input ref="inputRef" type="tel" />
    </label>
    <output aria-label="Raw value">{{ rawValue }}</output>
    <button type="button">Next</button>
  </main>
</template>
