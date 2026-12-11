<script setup lang="ts">
import { createNumberMask, trackInputMask } from "@zag-js/dom-query/mask"
import { onMounted, onUnmounted, ref } from "vue"

const mask = createNumberMask({ locale: "de-DE", formatOptions: { style: "currency", currency: "EUR" } })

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
      Amount
      <input ref="inputRef" type="text" inputmode="decimal" />
    </label>
    <output aria-label="Raw value">{{ rawValue }}</output>
    <button type="button">Next</button>
  </main>
</template>
