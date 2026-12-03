<script lang="ts" setup>
import { createCookieStorage } from "@zag-js/dom-query/storage"
import * as splitter from "@zag-js/splitter"
import { normalizeProps, useMachine, useSyncExternalStore } from "@zag-js/vue"
import "@styles/splitter.css"

// A cookie, so the server renders the saved sizes on the first paint. One entry per set of panels.
const layouts = createCookieStorage<Record<string, number[]>>({ key: "splitter-layouts", defaultValue: {} })

// The request's cookie header on the server; undefined in the browser, which reads document.cookie
const cookie = useRequestHeaders(["cookie"]).cookie
const saved = useSyncExternalStore(layouts.subscribe, layouts.get, () => layouts.read(cookie))

const showInspector = ref(true)

const panels = computed(
  () =>
    [
      { id: "nav", minSize: 20 },
      { id: "content", minSize: 30 },
      showInspector.value && { id: "inspector", minSize: 20 },
    ].filter(Boolean) as splitter.PanelData[],
)

const id = useId()
const service = useMachine(
  splitter.machine,
  computed(() => {
    const layout = splitter.layout(panels.value)
    return {
      id,
      panels: panels.value,
      defaultSize: saved.value[layout],
      onResizeEnd: (details: splitter.ResizeEndDetails) => layouts.set({ ...layouts.get(), [layout]: details.size }),
    }
  }),
)

const api = computed(() => splitter.connect(service, normalizeProps))
</script>

<template>
  <main class="splitter">
    <pre>{{ JSON.stringify(api.getSizes()) }}</pre>
    <button @click="showInspector = !showInspector">
      {{ showInspector ? "Hide Inspector" : "Show Inspector" }}
    </button>

    <div v-bind="api.getRootProps()">
      <div v-bind="api.getPanelProps({ id: 'nav' })">
        <p>Nav</p>
      </div>
      <div v-bind="api.getResizeTriggerProps({ id: 'nav:content' })" />
      <div v-bind="api.getPanelProps({ id: 'content' })">
        <p>Content</p>
      </div>
      <template v-if="showInspector">
        <div v-bind="api.getResizeTriggerProps({ id: 'content:inspector' })" />
        <div v-bind="api.getPanelProps({ id: 'inspector' })">
          <p>Inspector</p>
        </div>
      </template>
    </div>
  </main>
</template>
