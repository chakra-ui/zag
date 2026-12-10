<script setup lang="ts">
import * as zagSwitch from "@zag-js/switch"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { computed, useId } from "vue"

const props = defineProps<{ label: string; checked: boolean }>()
const emit = defineEmits<{ request: [checked: boolean] }>()

const id = useId()
const service = useMachine(
  zagSwitch.machine,
  computed(() => ({
    id,
    checked: props.checked,
    onCheckedChange: (details: zagSwitch.CheckedChangeDetails) => emit("request", details.checked),
  })),
)
const api = computed(() => zagSwitch.connect(service, normalizeProps))
</script>

<template>
  <label v-bind="api.getRootProps()" class="choice">
    <input v-bind="api.getHiddenInputProps()" />
    <span v-bind="api.getControlProps()" class="switch">
      <span v-bind="api.getThumbProps()" class="switch-thumb" />
    </span>
    <span v-bind="api.getLabelProps()">{{ props.label }}</span>
  </label>
</template>
