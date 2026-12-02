"use client"

import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/react"
import { UploadIcon, XIcon } from "lucide-react"
import { useEffect, useId, useState } from "react"
import "@styles/file-upload-previews.css"

function Preview(props: { api: fileUpload.Api; file: File }) {
  const { api, file } = props
  const [url, setUrl] = useState<string>()
  useEffect(() => {
    const next = URL.createObjectURL(file)
    setUrl(next)
    return () => URL.revokeObjectURL(next)
  }, [file])
  if (!url) return null
  return <img alt="" {...api.getItemPreviewImageProps({ file, url })} width={48} height={48} />
}

export default function Page() {
  const service = useMachine(fileUpload.machine, { id: useId(), multiple: true, accept: "image/*" })
  const api = fileUpload.connect(service, normalizeProps)

  return (
    <main className="file-upload file-upload-previews">
      <div {...api.getRootProps()}>
        <input data-testid="input" {...api.getHiddenInputProps()} />
        <div {...api.getDropzoneProps()}>
          <UploadIcon className="size-5 mb-2 text-muted" />
          <span>Drag images here</span>
          <span className="text-xs text-muted">PNG, JPEG or GIF</span>
        </div>
        <button {...api.getTriggerProps()}>Choose Images</button>

        <ul {...api.getItemGroupProps()}>
          {api.acceptedFiles.map((file) => (
            <li key={file.name} {...api.getItemProps({ file })}>
              <div {...api.getItemPreviewProps({ file })}>
                <Preview api={api} file={file} />
              </div>
              <span {...api.getItemNameProps({ file })}>{file.name}</span>
              <button {...api.getItemRemoveTriggerProps({ file })}>
                <XIcon className="size-3" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </main>
  )
}
