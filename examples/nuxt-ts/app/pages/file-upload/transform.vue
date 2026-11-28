<script setup lang="ts">
import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { UploadIcon, XIcon } from "lucide-vue-next"
import "@styles/file-upload.css"

// Re-encode via canvas, lowering quality until the image fits `maxKb`
async function compressImage(file: File, maxKb: number): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const canvas = document.createElement("canvas")
  canvas.width = bitmap.width
  canvas.height = bitmap.height
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0)
  bitmap.close()
  let blob: Blob = file
  for (let quality = 0.92; quality > 0.05; quality -= 0.1) {
    blob = await new Promise<Blob>((resolve) => canvas.toBlob((b) => resolve(b ?? file), "image/jpeg", quality))
    if (blob.size <= maxKb * 1024) break
  }
  return blob
}

const service = useMachine(fileUpload.machine, {
  id: useId(),
  accept: ["image/jpeg", "image/png"],
  transformFiles: (files, { signal }) =>
    Promise.all(
      files.map(async (file) => {
        const blob = await compressImage(file, 200)
        signal.throwIfAborted()
        return new File([blob], file.name, { type: blob.type })
      }),
    ),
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
        <span class="text-xs text-muted">JPEG or PNG images</span>
      </div>

      <button v-bind="api.getTriggerProps()">Choose Files...</button>

      <p v-if="api.transforming" class="text-sm text-muted">Compressing…</p>
      <p v-if="api.transformError != null" class="text-sm text-danger" data-testid="transform-error">
        Couldn't compress the image.
      </p>

      <ul v-bind="api.getItemGroupProps()">
        <li v-for="file in api.acceptedFiles" :key="file.name" v-bind="api.getItemProps({ file })">
          <span v-bind="api.getItemNameProps({ file })">{{ file.name }}</span>
          <span v-bind="api.getItemSizeTextProps({ file })">{{ api.getFileSize(file) }}</span>
          <button v-bind="api.getItemRemoveTriggerProps({ file })" data-variant="ghost" data-size="sm">
            <XIcon class="size-4" />
          </button>
        </li>
      </ul>

      <ul v-bind="api.getItemGroupProps({ type: 'rejected' })">
        <li
          v-for="{ file, errors } in api.rejectedFiles"
          :key="file.name"
          v-bind="api.getItemProps({ file, type: 'rejected' })"
        >
          <span v-bind="api.getItemNameProps({ file, type: 'rejected' })">{{ file.name }}</span>
          <span class="text-xs text-danger">{{ errors.join(", ") }}</span>
        </li>
      </ul>
    </div>
  </main>
</template>
