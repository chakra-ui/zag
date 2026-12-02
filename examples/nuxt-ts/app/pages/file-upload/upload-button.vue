<script setup lang="ts">
import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/file-upload.css"

const service = useMachine(fileUpload.machine, { id: useId(), name: "resume" })
const api = computed(() => fileUpload.connect(service, normalizeProps))
const file = computed(() => api.value.acceptedFiles[0])
</script>

<template>
  <main class="file-upload">
    <div v-bind="api.getRootProps()">
      <input data-testid="input" v-bind="api.getHiddenInputProps()" />
      <button v-bind="api.getTriggerProps()">Upload Resume</button>
      <span data-testid="file-name">{{ file?.name ?? "No file chosen" }}</span>
    </div>
  </main>
</template>
