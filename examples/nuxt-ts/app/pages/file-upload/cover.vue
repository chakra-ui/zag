<script setup lang="ts">
import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { FileIcon, UploadIcon, XIcon } from "lucide-vue-next"
import "@styles/file-upload-cover.css"

const service = useMachine(fileUpload.machine, { id: useId(), multiple: true, documentDropBehavior: "accept" })
const api = computed(() => fileUpload.connect(service, normalizeProps))
</script>

<template>
  <main class="file-upload-cover">
    <div v-bind="api.getRootProps()">
      <input data-testid="input" v-bind="api.getHiddenInputProps()" />

      <div class="hstack justify-between">
        <span class="text-sm text-muted">Drop files anywhere on this page.</span>
        <button v-bind="api.getTriggerProps()">
          <UploadIcon />
          Upload files
        </button>
      </div>

      <ul v-bind="api.getItemGroupProps()">
        <li v-for="file in api.acceptedFiles" :key="file.name" v-bind="api.getItemProps({ file })">
          <FileIcon class="size-4 text-muted" />
          <span v-bind="api.getItemNameProps({ file })">{{ file.name }}</span>
          <span v-bind="api.getItemSizeTextProps({ file })">{{ api.getFileSize(file) }}</span>
          <button v-bind="api.getItemRemoveTriggerProps({ file })" data-variant="ghost" data-size="sm">
            <XIcon class="size-4" />
          </button>
        </li>
      </ul>

      <div v-bind="api.getDropzoneProps()">
        <div class="file-upload-cover-message">
          <UploadIcon class="size-4" />
          Drop to upload
        </div>
      </div>
    </div>
  </main>
</template>
