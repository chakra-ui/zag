<script setup lang="ts">
import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { UploadIcon, XIcon } from "lucide-vue-next"
import { defineComponent, h, ref, watch } from "vue"
import "@styles/file-upload-previews.css"

const Preview = defineComponent(
  (props: { api: fileUpload.Api; file: File }) => {
    const url = ref<string>()
    watch(
      () => props.file,
      (file, _prev, onCleanup) => {
        onCleanup(props.api.createFileUrl(file, (value) => (url.value = value)))
      },
      { immediate: true },
    )
    return () => {
      if (!url.value) return null
      return h("img", {
        ...props.api.getItemPreviewImageProps({ file: props.file, url: url.value }),
        width: 48,
        height: 48,
      })
    }
  },
  { props: ["api", "file"] },
)

const service = useMachine(fileUpload.machine, { id: useId(), multiple: true, accept: "image/*" })
const api = computed(() => fileUpload.connect(service, normalizeProps))
</script>

<template>
  <main class="file-upload file-upload-previews">
    <div v-bind="api.getRootProps()">
      <input data-testid="input" v-bind="api.getHiddenInputProps()" />
      <div v-bind="api.getDropzoneProps()">
        <UploadIcon class="size-5 mb-2 text-muted" />
        <span>Drag images here</span>
        <span class="text-xs text-muted">PNG, JPEG or GIF</span>
      </div>
      <button v-bind="api.getTriggerProps()">Choose Images</button>

      <ul v-bind="api.getItemGroupProps()">
        <li v-for="file in api.acceptedFiles" :key="file.name" v-bind="api.getItemProps({ file })">
          <div v-bind="api.getItemPreviewProps({ file })">
            <Preview :api="api" :file="file" />
          </div>
          <span v-bind="api.getItemNameProps({ file })">{{ file.name }}</span>
          <button v-bind="api.getItemRemoveTriggerProps({ file })">
            <XIcon class="size-3" />
          </button>
        </li>
      </ul>
    </div>
  </main>
</template>
