<script setup lang="ts">
import * as tagsInput from "@zag-js/tags-input"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { XIcon } from "lucide-vue-next"
import "@styles/tags-input.css"

const id = useId()
const inputValue = ref("")

const service = useMachine(
  tagsInput.machine,
  computed<tagsInput.Props>(() => ({
    id,
    defaultValue: ["React"],
    inputValue: inputValue.value,
    // The owner refuses digits
    onInputValueChange: (details) => {
      if (!/\d/.test(details.inputValue)) inputValue.value = details.inputValue
    },
  })),
)

const api = computed(() => tagsInput.connect(service, normalizeProps))
</script>

<template>
  <main class="tags-input">
    <div v-bind="api.getRootProps()">
      <label v-bind="api.getLabelProps()">Frameworks (no digits)</label>
      <div v-bind="api.getControlProps()">
        <span v-for="(value, index) in api.value" :key="index" v-bind="api.getItemProps({ index, value })">
          <div v-bind="api.getItemPreviewProps({ index, value })">
            <span v-bind="api.getItemTextProps({ index, value })">{{ value }}</span>
            <button v-bind="api.getItemRemoveTriggerProps({ index, value })">
              <XIcon />
            </button>
          </div>
          <input v-bind="api.getItemInputProps({ index, value })" />
        </span>
        <input v-bind="api.getInputProps()" />
      </div>
      <input v-bind="api.getHiddenInputProps()" />
    </div>
    <output>text: {{ JSON.stringify(inputValue) }}</output>
  </main>
</template>
