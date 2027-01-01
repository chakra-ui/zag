<script setup lang="ts">
import { openPopupWindow } from "@zag-js/shared"

const popup = shallowRef<Document | null>(null)

const openPopup = () => {
  popup.value = openPopupWindow()
}
</script>

<template>
  <main>
    <p>Rendered into another window, where it keeps working while this page is hidden.</p>
    <button @click="openPopup">Open popup</button>
    <Teleport v-if="popup" :to="popup.body">
      <PopupTooltip :popup="popup" />
    </Teleport>
  </main>
</template>
