<script setup lang="ts">
import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { UploadIcon, XIcon } from "lucide-vue-next"
import { serializeForm } from "@zag-js/dom-query/form"
import "@styles/file-upload-form.css"

const disabled = ref(false)
const submitted = ref<string>()

const service = useMachine(fileUpload.machine, { id: useId(), name: "attachments", form: "application" })
const api = computed(() => fileUpload.connect(service, normalizeProps))

function onSubmit(event: Event) {
  event.preventDefault()
  const values = serializeForm(event.currentTarget as HTMLFormElement)
  const files = [values.attachments ?? []].flat() as File[]
  submitted.value = files.map((file) => file.name).join(",")
}
</script>

<template>
  <main class="file-upload file-upload-form vstack gap-4">
    <label>
      <input v-model="disabled" type="checkbox" />
      Disable fieldset
    </label>

    <fieldset class="vstack gap-4" :disabled="disabled">
      <legend>Attachments</legend>
      <div v-bind="api.getRootProps()">
        <input data-testid="input" v-bind="api.getHiddenInputProps()" />
        <div v-bind="api.getDropzoneProps()">
          <UploadIcon class="size-5 mb-2 text-muted" />
          <span>Drag your files here</span>
          <span class="text-xs text-muted">or click to browse</span>
        </div>
        <button v-bind="api.getTriggerProps()">Attach Files</button>

        <ul v-bind="api.getItemGroupProps()">
          <li v-for="file in api.acceptedFiles" :key="file.name" v-bind="api.getItemProps({ file })">
            <span v-bind="api.getItemNameProps({ file })">{{ file.name }}</span>
            <button v-bind="api.getItemRemoveTriggerProps({ file })" data-variant="ghost" data-size="sm">
              <XIcon class="size-4" />
            </button>
          </li>
        </ul>
      </div>
    </fieldset>

    <form id="application" @submit="onSubmit">
      <div class="hstack">
        <button type="submit">Send</button>
        <button type="reset">Reset</button>
      </div>
    </form>

    <output class="text-sm text-muted" data-testid="submitted">{{ submitted }}</output>
  </main>
</template>
