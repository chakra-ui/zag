<script setup lang="ts">
import * as scrollArea from "@zag-js/scroll-area"
import { createChatMessage as createMessage } from "@zag-js/shared"
import { mergeProps, normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/scroll-area.css"

const messages = ref(Array.from({ length: 20 }, (_, index) => createMessage(index + 1)))
const streaming = ref(true)

const service = useMachine(scrollArea.machine, { id: useId() })
const api = computed(() => scrollArea.connect(service, normalizeProps))

const viewportEl = ref<HTMLElement | null>(null)
const contentEl = ref<HTMLElement | null>(null)
const { details: sticky, scrollToBottom } = useStickToBottom(viewportEl, contentEl)

// the stream runs in the browser only, so it starts once mounted
onMounted(() => {
  watchEffect((onCleanup) => {
    if (!streaming.value) return
    const timer = setInterval(() => {
      const last = messages.value[messages.value.length - 1]
      messages.value = [...messages.value, createMessage(last.id + 1)]
    }, 800)
    onCleanup(() => clearInterval(timer))
  })
})

function loadOlder() {
  const first = messages.value[0].id
  messages.value = [...Array.from({ length: 5 }, (_, index) => createMessage(first - 5 + index)), ...messages.value]
}
</script>

<template>
  <main class="scroll-area">
    <div style="display: flex; gap: 8px">
      <button @click="streaming = !streaming">{{ streaming ? "Pause" : "Stream" }}</button>
      <button @click="loadOlder">Load older</button>
    </div>
    <div v-bind="mergeProps(api.getRootProps(), { style: { height: '320px' } })">
      <div ref="viewportEl" v-bind="api.getViewportProps()" :data-following="sticky.following || undefined">
        <div ref="contentEl" v-bind="api.getContentProps()">
          <p v-for="message in messages" :key="message.id" data-testid="message">
            <strong>{{ message.author }}</strong> {{ message.text }}
          </p>
        </div>
      </div>
      <div v-if="api.hasOverflowY" v-bind="api.getScrollbarProps({ orientation: 'vertical' })">
        <div v-bind="api.getThumbProps({ orientation: 'vertical' })" />
      </div>
      <button
        v-if="sticky.unseen"
        style="position: absolute; bottom: 12px; left: 50%; translate: -50% 0"
        @click="scrollToBottom({ behavior: 'smooth' })"
      >
        Jump to latest
      </button>
    </div>
  </main>

  <Toolbar>
    <pre>{{ JSON.stringify(sticky, null, 2) }}</pre>
  </Toolbar>
</template>
