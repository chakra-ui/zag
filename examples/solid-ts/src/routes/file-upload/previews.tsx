import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { UploadIcon, XIcon } from "lucide-solid"
import { For, Show, createEffect, createMemo, createSignal, createUniqueId } from "solid-js"
import "@styles/file-upload-previews.css"

function Preview(props: { api: fileUpload.Api; file: File }) {
  const [url, setUrl] = createSignal<string>()
  createEffect(
    () => props.file,
    (file) => props.api.createFileUrl(file, setUrl),
  )
  return (
    <Show when={url()}>
      {(url) => (
        <img alt="" {...props.api.getItemPreviewImageProps({ file: props.file, url: url() })} width={48} height={48} />
      )}
    </Show>
  )
}

export default function Page() {
  const service = useMachine(fileUpload.machine, { id: createUniqueId(), multiple: true, accept: "image/*" })
  const api = createMemo(() => fileUpload.connect(service, normalizeProps))

  return (
    <main class="file-upload file-upload-previews">
      <div {...api().getRootProps()}>
        <input data-testid="input" {...api().getHiddenInputProps()} />
        <div {...api().getDropzoneProps()}>
          <UploadIcon class="size-5 mb-2 text-muted" />
          <span>Drag images here</span>
          <span class="text-xs text-muted">PNG, JPEG or GIF</span>
        </div>
        <button {...api().getTriggerProps()}>Choose Images</button>

        <ul {...api().getItemGroupProps()}>
          <For each={api().acceptedFiles}>
            {(file) => (
              <li {...api().getItemProps({ file })}>
                <div {...api().getItemPreviewProps({ file })}>
                  <Preview api={api()} file={file} />
                </div>
                <span {...api().getItemNameProps({ file })}>{file.name}</span>
                <button {...api().getItemRemoveTriggerProps({ file })}>
                  <XIcon class="size-3" />
                </button>
              </li>
            )}
          </For>
        </ul>
      </div>
    </main>
  )
}
