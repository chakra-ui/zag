import * as fileUpload from "@zag-js/file-upload"
import { fileUploadControls } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { UploadIcon, XIcon } from "lucide-solid"
import { For, createMemo, createUniqueId } from "solid-js"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
import { useControls } from "~/hooks/use-controls"
import "@styles/file-upload.css"

export default function Page() {
  const controls = useControls(fileUploadControls)

  const service = useMachine(fileUpload.machine, controls.mergeProps<fileUpload.Props>({ id: createUniqueId() }))

  const api = createMemo(() => fileUpload.connect(service, normalizeProps))

  return (
    <>
      <main class="file-upload">
        <div {...api().getRootProps()}>
          <input data-testid="input" {...api().getHiddenInputProps()} />
          <div {...api().getDropzoneProps()}>
            <UploadIcon class="size-5 mb-2 text-muted" />
            <span>Drag your files here</span>
            <span class="text-xs text-muted">or click to browse</span>
          </div>

          <button {...api().getTriggerProps()}>Choose Files...</button>

          <ul {...api().getItemGroupProps()}>
            <For keyed={false} each={api().acceptedFiles}>
              {(file) => {
                return (
                  <li {...api().getItemProps({ file: file() })}>
                    <span {...api().getItemNameProps({ file: file() })}>{file().name}</span>
                    <span {...api().getItemSizeTextProps({ file: file() })}>{api().getFileSize(file())}</span>
                    <button {...api().getItemRemoveTriggerProps({ file: file() })} data-variant="ghost" data-size="sm">
                      <XIcon class="size-4" />
                    </button>
                  </li>
                )
              }}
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
