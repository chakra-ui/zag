<script setup lang="ts">
import * as fileUpload from "@zag-js/file-upload"
import { fileUploadControls } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { UploadIcon, XIcon } from "lucide-vue-next"
import "@styles/file-upload.css"

const names = (files: File[]) => files.map((file) => file.name).join(",")

const controls = useControls(fileUploadControls)

const files = ref<File[]>([])
const changes = ref<string[]>([])

const id = useId()
const service = useMachine(
  fileUpload.machine,
  controls.mergeProps<fileUpload.Props>(() => ({
    id,
    acceptedFiles: files.value,
    onFileChange(details) {
      files.value = details.acceptedFiles
    },
    onFileAccept(details) {
      changes.value = [...changes.value, `${details.reason} +${names(details.files)}`]
    },
    onFileRemove(details) {
      changes.value = [...changes.value, `${details.reason} -${names(details.files)}`]
    },
    onFileReject(details) {
      changes.value = [...changes.value, `${details.reason} !${names(details.files.map((item) => item.file))}`]
    },
  })),
)

const api = computed(() => fileUpload.connect(service, normalizeProps))
</script>

<template>
  <main class="file-upload">
    <div v-bind="api.getRootProps()">
      <input data-testid="input" v-bind="api.getHiddenInputProps()" />
      <div v-bind="api.getDropzoneProps()">
        <UploadIcon class="size-5 mb-2 text-muted" />
        <span>Drag your files here</span>
        <span class="text-xs text-muted">or click to browse</span>
      </div>

      <div class="hstack">
        <button v-bind="api.getTriggerProps()">Choose Files...</button>
        <button v-bind="api.getClearTriggerProps()">Clear</button>
        <button @click="files = []">Reset state</button>
      </div>

      <ul v-bind="api.getItemGroupProps()">
        <li v-for="file in api.acceptedFiles" :key="file.name" v-bind="api.getItemProps({ file })">
          <span v-bind="api.getItemNameProps({ file })">{{ file.name }}</span>
          <button v-bind="api.getItemRemoveTriggerProps({ file })" data-variant="ghost" data-size="sm">
            <XIcon class="size-4" />
          </button>
        </li>
      </ul>
    </div>

    <ol data-testid="changes">
      <li v-for="(change, index) in changes" :key="index">{{ change }}</li>
    </ol>
  </main>

  <Toolbar>
    <StateVisualizer :state="service" />
    <template #controls>
      <Controls :control="controls" />
    </template>
  </Toolbar>
</template>
