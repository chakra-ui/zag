"use client"

import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/react"
import { XIcon } from "lucide-react"
import { useId, useState } from "react"
import { serializeForm } from "@zag-js/dom-query/form"
import "@styles/file-upload-form.css"

const coverLetter = () => new File(["Dear team"], "cover-letter.txt", { type: "text/plain" })

export default function Page() {
  const [defaultAcceptedFiles] = useState(() => [coverLetter()])
  const [submitted, setSubmitted] = useState<string>()

  const service = useMachine(fileUpload.machine, {
    id: useId(),
    name: "attachments",
    multiple: true,
    required: true,
    defaultAcceptedFiles,
  })
  const api = fileUpload.connect(service, normalizeProps)

  return (
    <main className="file-upload file-upload-form vstack gap-4">
      <form
        className="vstack gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          const values = serializeForm(event.currentTarget)
          const files = [values.attachments ?? []].flat() as File[]
          setSubmitted(files.map((file) => file.name).join(","))
        }}
      >
        <div {...api.getRootProps()}>
          <input data-testid="input" {...api.getHiddenInputProps()} />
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
