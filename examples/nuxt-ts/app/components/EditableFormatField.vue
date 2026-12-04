<script setup lang="ts">
import * as editable from "@zag-js/editable"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/editable.css"

const props = defineProps<{
  name: string
  format: (value: string) => string
}>()

const id = useId()
const value = ref("abc")

const service = useMachine(
  editable.machine,
  computed<editable.Props>(() => ({
    id,
    getValueText: () => value.value,
    onCommit(details) {
      value.value = props.format(details.text)
    },
  })),
)

const api = computed(() => editable.connect(service, normalizeProps))
</script>

<template>
  <div :data-testid="name">
    <div>
      <input data-testid="input" v-bind="api.getInputProps()" :aria-label="name" />
      <span data-testid="preview" v-bind="api.getPreviewProps()">{{ value }}</span>
    </div>
    <output data-testid="value">{{ value }}</output>
  </div>
</template>
