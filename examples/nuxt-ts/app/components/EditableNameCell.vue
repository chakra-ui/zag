<script setup lang="ts">
import * as editable from "@zag-js/editable"
import { normalizeProps, useMachine } from "@zag-js/vue"

const props = defineProps<{ row: number; defaultName: string }>()
const emit = defineEmits<{ log: [entry: string] }>()

const name = ref(props.defaultName)

const service = useMachine(editable.machine, {
  id: useId(),
  getValueText: () => name.value,
  activationMode: "dblclick",
  onCommit: (details) => {
    emit("log", `Renamed ${name.value} to ${details.text}`)
    name.value = details.text
  },
  onCancel: () => emit("log", `Kept ${name.value}`),
})
const api = computed(() => editable.connect(service, normalizeProps))
</script>

<template>
  <div>
    <div>
      <input v-bind="api.getInputProps()" :aria-label="`Name, row ${props.row}`" />
      <span v-bind="api.getPreviewProps()">{{ name }}</span>
    </div>
  </div>
</template>
