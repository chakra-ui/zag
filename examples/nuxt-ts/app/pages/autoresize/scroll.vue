<script setup lang="ts">
import { autoresizeTextarea } from "@zag-js/dom-query/auto-resize"
import { onMounted, onUnmounted, ref } from "vue"

const textareaStyle =
  "display: block; width: 100%; box-sizing: border-box; resize: none; padding: 8px; font: 16px/24px sans-serif"

const messageRef = ref<HTMLTextAreaElement | null>(null)
const notesRef = ref<HTMLTextAreaElement | null>(null)
let cleanups: Array<VoidFunction | undefined> = []

onMounted(() => {
  cleanups = [autoresizeTextarea(messageRef.value), autoresizeTextarea(notesRef.value)]
})

onUnmounted(() => {
  cleanups.forEach((cleanup) => cleanup?.())
})
</script>

<template>
  <main>
    <!-- No scroll anchoring, like Safari, so a lost scroll position stays lost -->
    <div role="region" aria-label="Scroll area" style="height: 400px; overflow-y: auto; overflow-anchor: none">
      <div style="height: 300px">
        <textarea ref="notesRef" aria-label="Notes" rows="2" :style="`${textareaStyle}; max-height: 50%`" />
      </div>
      <div style="height: 600px; background: #eee">Tall content</div>
      <form>
        <textarea ref="messageRef" aria-label="Message" rows="2" :style="textareaStyle" />
        <button type="reset">Reset</button>
      </form>
    </div>
  </main>
</template>
