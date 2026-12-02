import * as fileUpload from "@zag-js/file-upload"
import { fileUploadControls } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { UploadIcon, XIcon } from "lucide-solid"
import { For, createMemo, createSignal, createUniqueId } from "solid-js"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
import { useControls } from "~/hooks/use-controls"
import "@styles/file-upload.css"

const names = (files: File[]) => files.map((file) => file.name).join(",")

export default function Page() {
  const controls = useControls(fileUploadControls)

  const [files, setFiles] = createSignal<File[]>([])
  const [changes, setChanges] = createSignal<string[]>([])

  const service = useMachine(
    fileUpload.machine,
    controls.mergeProps<fileUpload.Props>(() => ({
      id: createUniqueId(),
      acceptedFiles: files(),
      onFileChange(details) {
        setFiles(details.acceptedFiles)
      },
      onFileAccept(details) {
        setChanges((prev) => [...prev, `${details.reason} +${names(details.files)}`])
      },
      onFileRemove(details) {
        setChanges((prev) => [...prev, `${details.reason} -${names(details.files)}`])
      },
      onFileReject(details) {
        setChanges((prev) => [...prev, `${details.reason} !${names(details.files.map((item) => item.file))}`])
      },
    })),
  )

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

          <div class="hstack">
            <button {...api().getTriggerProps()}>Choose Files...</button>
            <button {...api().getClearTriggerProps()}>Clear</button>
            <button onClick={() => setFiles([])}>Reset state</button>
          </div>

          <ul {...api().getItemGroupProps()}>
            <For each={api().acceptedFiles}>
              {(file) => (
                <li {...api().getItemProps({ file })}>
                  <span {...api().getItemNameProps({ file })}>{file.name}</span>
                  <button {...api().getItemRemoveTriggerProps({ file })} data-variant="ghost" data-size="sm">
                    <XIcon class="size-4" />
                  </button>
                </li>
              )}
            </For>
          </ul>
        </div>

        <ol data-testid="changes">
          <For each={changes()}>{(change) => <li>{change}</li>}</For>
        </ol>
      </main>

      <Toolbar controls={controls}>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
