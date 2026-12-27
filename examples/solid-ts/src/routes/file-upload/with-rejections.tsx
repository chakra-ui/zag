import * as fileUpload from "@zag-js/file-upload"
import { fileUploadControls } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { UploadIcon, XIcon } from "lucide-solid"
import { createMemo, createUniqueId, For } from "solid-js"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
import { useControls } from "~/hooks/use-controls"
import "@styles/file-upload.css"

export default function Page() {
  const controls = useControls(fileUploadControls)

  const service = useMachine(fileUpload.machine, {
    id: createUniqueId(),
    multiple: true,
    maxFiles: 2,
    accept: ["image/*", "font/*", "text/plain"],
    maxFileSize: 5_000_000,
  })

  const api = createMemo(() => fileUpload.connect(service, normalizeProps))

  return (
    <>
      <main class="file-upload">
        <div {...api().getRootProps()}>
          <input data-testid="input" {...api().getHiddenInputProps()} />
          <div {...api().getDropzoneProps()}>
            <UploadIcon class="size-5 mb-2 text-muted" />
            <span>Drag your files here</span>
            <span class="text-xs text-muted">Images, fonts and text files, up to 5 MB</span>
          </div>

          <button {...api().getTriggerProps()}>Choose Files...</button>

          <h4>Accepted files</h4>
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

          <h4>Rejected files</h4>
          <ul {...api().getItemGroupProps({ type: "rejected" })}>
            <For keyed={false} each={api().rejectedFiles}>
              {(item) => (
                <li {...api().getItemProps({ file: item().file, type: "rejected" })}>
                  <span {...api().getItemNameProps({ file: item().file, type: "rejected" })}>{item().file.name}</span>
                  <span class="text-xs text-danger">{item().errors.join(", ")}</span>
                  <button
                    {...api().getItemRemoveTriggerProps({ file: item().file, type: "rejected" })}
                    data-variant="ghost"
                    data-size="sm"
                  >
                    <XIcon class="size-4" />
                  </button>
                </li>
              )}
            </For>
          </ul>
        </div>
      </main>

      <Toolbar controls={controls}>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
