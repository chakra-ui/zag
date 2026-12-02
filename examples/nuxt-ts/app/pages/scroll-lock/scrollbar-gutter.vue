<script setup lang="ts">
import { lockScroll } from "@zag-js/dom-query/scroll-lock"
import "@styles/scroll-lock.css"

const locked = ref(false)

watchEffect((onCleanup) => {
  if (!locked.value) return
  onCleanup(lockScroll())
})
</script>

<template>
  <main>
    <div class="scrollbar-gutter">
      <div class="header">Northwind Design</div>
      <p class="hint">Lock scrolling and watch the header keep its width.</p>
      <button :aria-pressed="locked" @click="locked = !locked">
        {{ locked ? "Unlock scrolling" : "Lock scrolling" }}
      </button>
    </div>
  </main>
</template>
