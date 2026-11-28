<script lang="ts">
  import * as fileUpload from "@zag-js/file-upload"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import { UploadIcon, XIcon } from "lucide-svelte"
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

  const id = $props.id()
  const service = useMachine(fileUpload.machine, {
    id,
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

  const api = $derived(fileUpload.connect(service, normalizeProps))
</script>

<main class="file-upload">
  <div {...api.getRootProps()}>
    <input data-testid="input" {...api.getHiddenInputProps()} />
    <div {...api.getDropzoneProps()}>
      <UploadIcon class="size-5 mb-2 text-muted" />
      <span>Drag your files here</span>
      <span class="text-xs text-muted">JPEG or PNG images</span>
    </div>

    <button {...api.getTriggerProps()}>Choose Files...</button>

    {#if api.transforming}
      <p class="text-sm text-muted">Compressing…</p>
    {/if}
    {#if api.transformError != null}
      <p class="text-sm text-danger" data-testid="transform-error">Couldn't compress the image.</p>
    {/if}

    <ul {...api.getItemGroupProps()}>
      {#each api.acceptedFiles as file (file.name)}
        <li {...api.getItemProps({ file })}>
          <span {...api.getItemNameProps({ file })}>{file.name}</span>
          <span {...api.getItemSizeTextProps({ file })}>{api.getFileSize(file)}</span>
          <button {...api.getItemRemoveTriggerProps({ file })} data-variant="ghost" data-size="sm">
            <XIcon class="size-4" />
          </button>
        </li>
      {/each}
    </ul>

    <ul {...api.getItemGroupProps({ type: "rejected" })}>
      {#each api.rejectedFiles as { file, errors } (file.name)}
        <li {...api.getItemProps({ file, type: "rejected" })}>
          <span {...api.getItemNameProps({ file, type: "rejected" })}>{file.name}</span>
          <span class="text-xs text-danger">{errors.join(", ")}</span>
        </li>
      {/each}
    </ul>
  </div>
</main>
