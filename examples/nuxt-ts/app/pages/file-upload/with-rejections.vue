<script setup lang="ts">
import * as fileUpload from "@zag-js/file-upload"
import { fileUploadControls } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { UploadIcon, XIcon } from "lucide-vue-next"
import "@styles/file-upload.css"

const controls = useControls(fileUploadControls)

const service = useMachine(fileUpload.machine, {
  id: useId(),
  multiple: true,
  maxFiles: 2,
  accept: ["image/*", "font/*", "text/plain"],
  maxFileSize: 5_000_000,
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
        <span class="text-xs text-muted">Images, fonts and text files, up to 5 MB</span>
      </div>

      <button v-bind="api.getTriggerProps()">Choose Files...</button>

      <h4>Accepted files</h4>
      <ul v-bind="api.getItemGroupProps()">
        <li v-for="file in api.acceptedFiles" :key="file.name" v-bind="api.getItemProps({ file })">
          <span v-bind="api.getItemNameProps({ file })">{{ file.name }}</span>
          <span v-bind="api.getItemSizeTextProps({ file })">{{ api.getFileSize(file) }}</span>
          <button v-bind="api.getItemRemoveTriggerProps({ file })" data-variant="ghost" data-size="sm">
            <XIcon class="size-4" />
          </button>
        </li>
      </ul>

      <h4>Rejected files</h4>
      <ul v-bind="api.getItemGroupProps({ type: 'rejected' })">
        <li
          v-for="{ file, errors } in api.rejectedFiles"
          :key="file.name"
          v-bind="api.getItemProps({ file, type: 'rejected' })"
        >
          <span v-bind="api.getItemNameProps({ file, type: 'rejected' })">{{ file.name }}</span>
          <span class="text-xs text-danger">{{ errors.join(", ") }}</span>
          <button
            v-bind="api.getItemRemoveTriggerProps({ file, type: 'rejected' })"
            data-variant="ghost"
            data-size="sm"
          >
            <XIcon class="size-4" />
          </button>
        </li>
      </ul>
    </div>
  </main>

  <Toolbar>
    <StateVisualizer :state="service" />
    <template #controls>
      <Controls :control="controls" />
    </template>
  </Toolbar>
</template>
