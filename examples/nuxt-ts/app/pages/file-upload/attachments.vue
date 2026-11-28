<script setup lang="ts">
import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { ArrowUpIcon, FileIcon, PaperclipIcon, XIcon } from "lucide-vue-next"
import "@styles/file-upload-attachments.css"

const service = useMachine(fileUpload.machine, { id: useId(), multiple: true })
const api = computed(() => fileUpload.connect(service, normalizeProps))

function onPaste(event: ClipboardEvent) {
  if (api.value.setClipboardFiles(event.clipboardData)) event.preventDefault()
}
</script>

<template>
  <main class="file-upload-attachments">
    <div v-bind="api.getRootProps()">
      <input data-testid="input" v-bind="api.getHiddenInputProps()" />
      <div v-bind="api.getDropzoneProps({ disableClick: true })">
        <ul v-bind="api.getItemGroupProps()" aria-label="Attachments">
          <li v-for="file in api.acceptedFiles" :key="file.name" v-bind="api.getItemProps({ file })">
            <FileIcon class="size-4 text-muted" />
            <span v-bind="api.getItemNameProps({ file })">{{ file.name }}</span>
            <span v-bind="api.getItemSizeTextProps({ file })">{{ api.getFileSize(file) }}</span>
            <button v-bind="api.getItemRemoveTriggerProps({ file })" data-variant="ghost" data-size="sm">
              <XIcon class="size-3" />
            </button>
          </li>
        </ul>

        <textarea data-variant="ghost" aria-label="Message" placeholder="Write a message…" @paste="onPaste" />

        <div class="hstack justify-between">
          <button v-bind="api.getTriggerProps()" aria-label="Attach files" data-variant="ghost">
            <PaperclipIcon class="size-4" />
          </button>
          <button type="button" aria-label="Send" data-variant="solid">
            <ArrowUpIcon class="size-4" />
          </button>
        </div>
      </div>
    </div>
  </main>
</template>
