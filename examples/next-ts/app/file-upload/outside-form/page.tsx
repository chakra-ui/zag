"use client"

import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/react"
import { UploadIcon, XIcon } from "lucide-react"
import { useId, useState } from "react"
import { serializeForm } from "@zag-js/dom-query/form"
import "@styles/file-upload-form.css"

export default function Page() {
  const [disabled, setDisabled] = useState(false)
  const [submitted, setSubmitted] = useState<string>()

  const service = useMachine(fileUpload.machine, { id: useId(), name: "attachments", form: "application" })
  const api = fileUpload.connect(service, normalizeProps)

  return (
    <main className="file-upload file-upload-form vstack gap-4">
      <label>
        <input type="checkbox" checked={disabled} onChange={(event) => setDisabled(event.currentTarget.checked)} />
        Disable fieldset
      </label>

      <fieldset className="vstack gap-4" disabled={disabled}>
        <legend>Attachments</legend>
        <div {...api.getRootProps()}>
          <input data-testid="input" {...api.getHiddenInputProps()} />
          <div {...api.getDropzoneProps()}>
            <UploadIcon className="size-5 mb-2 text-muted" />
            <span>Drag your files here</span>
            <span className="text-xs text-muted">or click to browse</span>
          </div>
          <button {...api.getTriggerProps()}>Attach Files</button>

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
      </fieldset>

      <form
        id="application"
        onSubmit={(event) => {
          event.preventDefault()
          const values = serializeForm(event.currentTarget)
          const files = [values.attachments ?? []].flat() as File[]
          setSubmitted(files.map((file) => file.name).join(","))
        }}
      >
        <div className="hstack">
          <button type="submit">Send</button>
          <button type="reset">Reset</button>
        </div>
      </form>

      <output className="text-sm text-muted" data-testid="submitted">
        {submitted}
      </output>
    </main>
  )
}
