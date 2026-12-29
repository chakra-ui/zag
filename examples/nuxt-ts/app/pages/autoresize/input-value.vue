<script setup lang="ts">
import { autoResizeInput } from "@zag-js/dom-query/auto-resize"
import { onMounted, onUnmounted, ref } from "vue"
import "@styles/autoresize.css"

const boardRef = ref<HTMLInputElement | null>(null)
const teamRef = ref<HTMLInputElement | null>(null)
const board = ref("Roadmap")
let cleanups: Array<VoidFunction | undefined> = []

onMounted(() => {
  cleanups = [autoResizeInput(boardRef.value), autoResizeInput(teamRef.value)]
})

onUnmounted(() => {
  cleanups.forEach((cleanup) => cleanup?.())
})

function onInput(event: Event) {
  const input = event.target as HTMLInputElement
  const next = input.value.replace(/\d/g, "")
  input.value = next
  board.value = next
}
</script>

<template>
  <main>
    <div class="autoresize-input-width">
      <label>
        <span>Board name</span>
        <input ref="boardRef" :value="board" spellcheck="false" @input="onInput" />
      </label>
      <button @click="board = 'Roadmap for the whole team'">Suggest a name</button>
      <button @click="board = ''">Clear</button>

      <form>
        <label>
          <span>Team name</span>
          <input ref="teamRef" value="Design" spellcheck="false" />
        </label>
        <button type="reset">Reset</button>
      </form>
    </div>
  </main>
</template>
