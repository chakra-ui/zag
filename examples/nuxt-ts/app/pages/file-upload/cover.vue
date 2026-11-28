<script setup lang="ts">
import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { XIcon } from "lucide-vue-next"
import "@styles/file-upload.css"

const service = useMachine(fileUpload.machine, { id: useId() })
const api = computed(() => fileUpload.connect(service, normalizeProps))
</script>

<template>
  <main class="file-upload">
    <div v-bind="api.getRootProps()">
      <div v-bind="api.getDropzoneProps({ disableClick: true })" data-cover="">
        <p v-if="api.dragging">Drop any files here to upload</p>
      </div>
      <div style="position: relative">
        <input v-bind="api.getHiddenInputProps()" />
        <div class="hstack">
          <button v-bind="api.getTriggerProps()">Choose Files...</button>
          <button>Normal Button</button>
        </div>

        <ul v-bind="api.getItemGroupProps()">
          <li v-for="file in api.acceptedFiles" :key="file.name" v-bind="api.getItemProps({ file })">
            <span v-bind="api.getItemNameProps({ file })">{{ file.name }}</span>
            <span v-bind="api.getItemSizeTextProps({ file })">{{ api.getFileSize(file) }}</span>
            <button v-bind="api.getItemRemoveTriggerProps({ file })" data-variant="ghost" data-size="sm">
              <XIcon class="size-4" />
            </button>
          </li>
        </ul>
      </div>
    </div>
  </main>
</template>
