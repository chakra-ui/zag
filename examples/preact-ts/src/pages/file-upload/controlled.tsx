import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/preact"
import { UploadIcon, XIcon } from "lucide-preact"
import { fileUploadControls } from "@zag-js/shared"
import { useId, useState } from "preact/hooks"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
import { useControls } from "../../hooks/use-controls"
import "@styles/file-upload.css"

const names = (files: File[]) => files.map((file) => file.name).join(",")

export default function Page() {
  const controls = useControls(fileUploadControls)

  const [files, setFiles] = useState<File[]>([])
  const [changes, setChanges] = useState<string[]>([])

  const service = useMachine(fileUpload.machine, {
    id: useId(),
    ...controls.context,
    acceptedFiles: files,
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
  })

  const api = fileUpload.connect(service, normalizeProps)

  return (
    <>
      <main className="file-upload">
        <div {...api.getRootProps()}>
          <input data-testid="input" {...api.getHiddenInputProps()} />
          <div {...api.getDropzoneProps()}>
            <UploadIcon className="size-5 mb-2 text-muted" />
            <span>Drag your files here</span>
            <span className="text-xs text-muted">or click to browse</span>
          </div>

          <div className="hstack">
            <button {...api.getTriggerProps()}>Choose Files...</button>
            <button {...api.getClearTriggerProps()}>Clear</button>
            <button onClick={() => setFiles([])}>Reset state</button>
          </div>

          <ul {...api.getItemGroupProps()}>
            {api.acceptedFiles.map((file) => (
              <li key={file.name} {...api.getItemProps({ file })}>
                <span {...api.getItemNameProps({ file })}>{file.name}</span>
                <button {...api.getItemRemoveTriggerProps({ file })} data-variant="ghost" data-size="sm">
                  <XIcon className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>

        <ol data-testid="changes">
          {changes.map((change, index) => (
            <li key={index}>{change}</li>
          ))}
        </ol>
      </main>

      <Toolbar controls={controls.ui}>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
