import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/preact"
import { UploadIcon, XIcon } from "lucide-preact"
import { fileUploadControls } from "@zag-js/shared"
import { useId } from "preact/hooks"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
import { useControls } from "../../hooks/use-controls"
import "@styles/file-upload.css"

export default function Page() {
  const controls = useControls(fileUploadControls)

  const service = useMachine(fileUpload.machine, {
    id: useId(),
    multiple: true,
    maxFiles: 2,
    accept: ["image/*", "font/*", "text/plain"],
    maxFileSize: 5_000_000,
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
            <span className="text-xs text-muted">Images, fonts and text files, up to 5 MB</span>
          </div>

          <button {...api.getTriggerProps()}>Choose Files...</button>

          <h4>Accepted files</h4>
          <ul {...api.getItemGroupProps()}>
            {api.acceptedFiles.map((file) => {
              return (
                <li key={file.name} {...api.getItemProps({ file })}>
                  <span {...api.getItemNameProps({ file })}>{file.name}</span>
                  <span {...api.getItemSizeTextProps({ file })}>{api.getFileSize(file)}</span>
                  <button {...api.getItemRemoveTriggerProps({ file })} data-variant="ghost" data-size="sm">
                    <XIcon className="size-4" />
                  </button>
                </li>
              )
            })}
          </ul>

          <h4>Rejected files</h4>
          <ul {...api.getItemGroupProps({ type: "rejected" })}>
            {api.rejectedFiles.map(({ file, errors }) => {
              return (
                <li key={file.name} {...api.getItemProps({ file, type: "rejected" })}>
                  <span {...api.getItemNameProps({ file, type: "rejected" })}>{file.name}</span>
                  <span className="text-xs text-danger">{errors.join(", ")}</span>
                  <button
                    {...api.getItemRemoveTriggerProps({ file, type: "rejected" })}
                    data-variant="ghost"
                    data-size="sm"
                  >
                    <XIcon className="size-4" />
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </main>

      <Toolbar controls={controls.ui}>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
