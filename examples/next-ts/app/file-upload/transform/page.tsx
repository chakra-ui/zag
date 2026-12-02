"use client"

import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/react"
import { UploadIcon, XIcon } from "lucide-react"
import { compressAccurately } from "image-conversion"
import { useId } from "react"
import "@styles/file-upload.css"

export default function Page() {
  const service = useMachine(fileUpload.machine, {
    id: useId(),
    accept: ["image/jpeg", "image/png"],
    transformFiles: async (files, { signal }) => {
      return Promise.all(
        files.map(async (file) => {
          const blob = await compressAccurately(file, 200)
          signal.throwIfAborted()
          return new File([blob], file.name, { type: blob.type })
        }),
      )
    },
  })

  const api = fileUpload.connect(service, normalizeProps)

  return (
    <main className="file-upload">
      <div {...api.getRootProps()}>
        <input data-testid="input" {...api.getHiddenInputProps()} />
        <div {...api.getDropzoneProps()}>
          <UploadIcon className="size-5 mb-2 text-muted" />
          <span>Drag your files here</span>
          <span className="text-xs text-muted">JPEG or PNG images</span>
        </div>

        <button {...api.getTriggerProps()}>Choose Files...</button>

        {api.transforming && <p className="text-sm text-muted">Compressing…</p>}
        {api.transformError != null && (
          <p className="text-sm text-danger" data-testid="transform-error">
            Couldn&apos;t compress the image.
          </p>
        )}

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

        <ul {...api.getItemGroupProps({ type: "rejected" })}>
          {api.rejectedFiles.map(({ file, errors }) => (
            <li key={file.name} {...api.getItemProps({ file, type: "rejected" })}>
              <span {...api.getItemNameProps({ file, type: "rejected" })}>{file.name}</span>
              <span className="text-xs text-danger">{errors.join(", ")}</span>
            </li>
          ))}
        </ul>
      </div>
    </main>
  )
}
