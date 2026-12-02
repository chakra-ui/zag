<script setup lang="ts">
import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { UploadIcon, XIcon } from "lucide-vue-next"
import "@styles/file-upload-form.css"

// Plain form handling: validate on submit, then re-validate as files change
const service = useMachine(fileUpload.machine, { id: useId() })
const api = computed(() => fileUpload.connect(service, normalizeProps))

const submitted = ref(false)
const error = computed(() => (submitted.value && !api.value.acceptedFiles.length ? "This is required" : undefined))

function onSubmit() {
  submitted.value = true
  if (error.value) return
  console.log({ file: api.value.acceptedFiles })
}
</script>

<template>
  <main class="file-upload file-upload-form">
    <form style="width: 100%" @submit.prevent="onSubmit">
      <div v-bind="api.getRootProps()">
        <input v-bind="api.getHiddenInputProps()" name="file" />
        <div v-bind="api.getDropzoneProps()">
          <UploadIcon class="size-5 mb-2 text-muted" />
          <span>Drag your files here</span>
          <button v-bind="api.getTriggerProps()">Open Dialog</button>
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

        <button type="submit">Submit</button>

        {{ error }}
      </div>
    </form>
  </main>
</template>
