<script setup lang="ts">
import * as drawer from "@zag-js/drawer"
import { normalizeProps, useMachine } from "@zag-js/vue"
import Presence from "~/components/Presence.vue"
import styles from "@styles/drawer.module.css"

const open = ref(false)
const refuse = ref(true)
const asked = ref<string[]>([])

const id = useId()
const service = useMachine(
  drawer.machine,
  computed(() => ({
    id,
    open: open.value,
    onOpenChange(details: drawer.OpenChangeDetails) {
      asked.value.push(`${details.open ? "open" : "close"}: ${details.reason}`)
      if (!refuse.value) open.value = details.open
    },
  })),
)

const api = computed(() => drawer.connect(service, normalizeProps))
</script>

<template>
  <main>
    <label>
      <input v-model="refuse" type="checkbox" />
      Refuse changes
    </label>

    <button type="button" :class="styles.trigger" @click="open = true">Open from the owner</button>

    <output aria-label="Asked">{{ asked.join(", ") || "-" }}</output>

    <div :class="styles.swipeArea" v-bind="api.getSwipeAreaProps()" />

    <Presence :class="styles.backdrop" v-bind="api.getBackdropProps()" />
    <div :class="styles.positioner" v-bind="api.getPositionerProps()">
      <Presence :class="styles.content" v-bind="api.getContentProps()">
        <div :class="styles.grabber" v-bind="api.getGrabberProps()">
          <div :class="styles.grabberIndicator" v-bind="api.getGrabberIndicatorProps()" />
        </div>
        <div v-bind="api.getTitleProps()">Drawer</div>
        <p v-bind="api.getDescriptionProps()">Its owner refuses to open or close it.</p>
        <button v-bind="api.getCloseTriggerProps()">Close</button>
      </Presence>
    </div>
  </main>
</template>
