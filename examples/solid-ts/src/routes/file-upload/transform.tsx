import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { UploadIcon, XIcon } from "lucide-solid"
import { createMemo, createUniqueId, For, Show } from "solid-js"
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

export default function Page() {
  const service = useMachine(fileUpload.machine, {
    id: createUniqueId(),
    accept: ["image/jpeg", "image/png"],
    transformFiles: async (files, { signal }) => {
      return Promise.all(
        files.map(async (file) => {
          const blob = await compressImage(file, 200)
          signal.throwIfAborted()
          return new File([blob], file.name, { type: blob.type })
        }),
      )
    },
  })

  const api = createMemo(() => fileUpload.connect(service, normalizeProps))

  return (
    <main class="file-upload">
      <div {...api().getRootProps()}>
        <input data-testid="input" {...api().getHiddenInputProps()} />
        <div {...api().getDropzoneProps()}>
          <UploadIcon class="size-5 mb-2 text-muted" />
          <span>Drag your files here</span>
          <span class="text-xs text-muted">JPEG or PNG images</span>
        </div>

        <button {...api().getTriggerProps()}>Choose Files...</button>

        <Show when={api().transforming}>
          <p class="text-sm text-muted">Compressing…</p>
        </Show>
        <Show when={api().transformError != null}>
          <p class="text-sm text-danger" data-testid="transform-error">
            Couldn't compress the image.
          </p>
        </Show>

        <ul {...api().getItemGroupProps()}>
          <For keyed={false} each={api().acceptedFiles}>
            {(file) => (
              <li {...api().getItemProps({ file: file() })}>
                <span {...api().getItemNameProps({ file: file() })}>{file().name}</span>
                <span {...api().getItemSizeTextProps({ file: file() })}>{api().getFileSize(file())}</span>
                <button {...api().getItemRemoveTriggerProps({ file: file() })} data-variant="ghost" data-size="sm">
                  <XIcon class="size-4" />
                </button>
              </li>
            )}
          </For>
        </ul>

        <ul {...api().getItemGroupProps({ type: "rejected" })}>
          <For each={api().rejectedFiles}>
            {(rejection) => (
              <li {...api().getItemProps({ file: rejection.file, type: "rejected" })}>
                <span {...api().getItemNameProps({ file: rejection.file, type: "rejected" })}>
                  {rejection.file.name}
                </span>
                <span class="text-xs text-danger">{rejection.errors.join(", ")}</span>
              </li>
            )}
          </For>
        </ul>
      </div>
    </main>
  )
}
