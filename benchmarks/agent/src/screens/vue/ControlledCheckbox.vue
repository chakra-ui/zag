<script setup lang="ts">
import * as checkbox from "@zag-js/checkbox"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { computed, useId } from "vue"

type Checked = boolean | "indeterminate"

const props = defineProps<{ label: string; checked: Checked }>()
const emit = defineEmits<{ request: [checked: Checked] }>()

const id = useId()
const service = useMachine(
  checkbox.machine,
  computed(() => ({
    id,
    checked: props.checked,
    onCheckedChange: (details: checkbox.CheckedChangeDetails) => emit("request", details.checked),
  })),
)
const api = computed(() => checkbox.connect(service, normalizeProps))
</script>

<template>
  <label v-bind="api.getRootProps()" class="choice">
    <input v-bind="api.getHiddenInputProps()" />
    <span v-bind="api.getControlProps()" class="switch" />
    <span v-bind="api.getLabelProps()">{{ props.label }}</span>
  </label>
</template>
