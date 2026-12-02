<script setup lang="ts">
import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { UploadIcon, XIcon } from "lucide-vue-next"
import "@styles/file-upload.css"

const service = useMachine(fileUpload.machine, {
  id: useId(),
  multiple: true,
  validate(file, { acceptedFiles }) {
    return acceptedFiles.some((other) => other.name === file.name) ? ["DUPLICATE_NAME"] : null
  },
})
const api = computed(() => fileUpload.connect(service, normalizeProps))
</script>

<template>
  <main class="file-upload">
    <div v-bind="api.getRootProps()">
      <input data-testid="input" v-bind="api.getHiddenInputProps()" />
      <div v-bind="api.getDropzoneProps()">
        <UploadIcon class="size-5 mb-2 text-muted" />
        <span>Drag your files here</span>
        <span class="text-xs text-muted">A name already in the list is rejected</span>
      </div>
      <button v-bind="api.getTriggerProps()">Choose Files</button>

      <ul v-bind="api.getItemGroupProps()">
        <li v-for="file in api.acceptedFiles" :key="file.name + file.size" v-bind="api.getItemProps({ file })">
          <span v-bind="api.getItemNameProps({ file })">{{ file.name }}</span>
          <button v-bind="api.getItemRemoveTriggerProps({ file })" data-variant="ghost" data-size="sm">
            <XIcon class="size-4" />
          </button>
        </li>
      </ul>

      <ul v-bind="api.getItemGroupProps({ type: 'rejected' })">
        <li
          v-for="{ file, errors } in api.rejectedFiles"
          :key="file.name + file.size"
          v-bind="api.getItemProps({ file, type: 'rejected' })"
        >
          <span v-bind="api.getItemNameProps({ file, type: 'rejected' })">{{ file.name }}</span>
          <span class="text-xs text-danger">{{ errors.join(", ") }}</span>
        </li>
      </ul>
    </div>
  </main>
</template>
