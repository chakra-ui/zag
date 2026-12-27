import { serializeForm } from "@zag-js/dom-query/form"
import * as field from "@zag-js/field"
import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useEffect, useId, useState } from "react"
import {
  LuCircleAlert,
  LuFile,
  LuFolder,
  LuImagePlus,
  LuPaperclip,
  LuUpload,
  LuUser,
  LuX,
} from "react-icons/lu"
import styles from "../../styles/machines/file-upload.module.css"
import { Button, Log, Row, Stack, show } from "./shared"

function useFileUpload(props: Partial<fileUpload.Props> = {}) {
  const service = useMachine(fileUpload.machine, { id: useId(), ...props })
  return fileUpload.connect(service, normalizeProps)
}

const errorMessages: Record<string, string> = {
  TOO_MANY_FILES: "Too many files",
  FILE_INVALID_TYPE: "File type not allowed",
  FILE_TOO_LARGE: "File is too large",
  FILE_TOO_SMALL: "File is too small",
  FILE_EXISTS: "Already added",
  NOT_A_PDF: "Only PDFs are allowed",
  OVER_QUOTA: "Over the 10 MB total",
}

const describeErrors = (errors: string[]) =>
  errors.map((error) => errorMessages[error] ?? error).join(", ")

function Dropzone(props: {
  api: fileUpload.Api
  hint?: string
  trigger?: string
}) {
  const { api } = props
  return (
    <div className={styles.Dropzone} {...api.getDropzoneProps()}>
      <input {...api.getHiddenInputProps()} />
      <LuUpload className={styles.DropzoneIcon} />
      <span className={styles.DropzoneText}>
        Drop files here or{" "}
        <button className={styles.Trigger} {...api.getTriggerProps()}>
          {props.trigger ?? "browse"}
        </button>
      </span>
      {props.hint && <span className={styles.Hint}>{props.hint}</span>}
    </div>
  )
}

function Upload(props: {
  api: fileUpload.Api
  label?: string
  hint?: string
  trigger?: string
}) {
  const { api } = props
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label className={styles.Label} {...api.getLabelProps()}>
        {props.label ?? "Attachments"}
      </label>
      <Dropzone api={api} hint={props.hint} trigger={props.trigger} />
      <FileList api={api} />
    </div>
  )
}

function FileList(props: { api: fileUpload.Api }) {
  const { api } = props
  if (!api.acceptedFiles.length && !api.rejectedFiles.length) return null
  return (
    <ul className={styles.ItemGroup} {...api.getItemGroupProps()}>
      {api.acceptedFiles.map((file, index) => (
        <li
          key={`${file.name}-${index}`}
          className={styles.Item}
          {...api.getItemProps({ file })}
        >
          <LuFile className={styles.ItemIcon} />
          <div className={styles.ItemBody}>
            <div
              className={styles.ItemName}
              {...api.getItemNameProps({ file })}
            >
              {file.name}
            </div>
            <div
              className={styles.ItemMeta}
              {...api.getItemSizeTextProps({ file })}
            >
              {api.getFileSize(file)}
            </div>
          </div>
          <button
            className={styles.ItemRemove}
            {...api.getItemRemoveTriggerProps({ file })}
          >
            <LuX />
          </button>
        </li>
      ))}
      {api.rejectedFiles.map(({ file, errors }, index) => (
        <li
          key={`rejected-${file.name}-${index}`}
          className={styles.Item}
          {...api.getItemProps({ file, type: "rejected" })}
        >
          <LuCircleAlert className={styles.ItemIcon} />
          <div className={styles.ItemBody}>
            <div
              className={styles.ItemName}
              {...api.getItemNameProps({ file, type: "rejected" })}
            >
              {file.name}
            </div>
            <div className={styles.ItemMeta}>{describeErrors(errors)}</div>
          </div>
          <button
            className={styles.ItemRemove}
            {...api.getItemRemoveTriggerProps({ file, type: "rejected" })}
          >
            <LuX />
          </button>
        </li>
      ))}
    </ul>
  )
}

export function FileUploadAccept() {
  const api = useFileUpload({
    accept: ["image/png", "image/jpeg"],
    multiple: true,
  })
  return <Upload api={api} label="Photos" hint="PNG or JPEG" />
}

export function FileUploadMaxFiles() {
  const api = useFileUpload({ multiple: true, maxFiles: 3 })
  return (
    <Stack>
      <Upload api={api} hint="Up to 3 files" />
      <Log label="remainingFiles" value={api.remainingFiles} />
    </Stack>
  )
}

export function FileUploadFileSize() {
  const api = useFileUpload({
    multiple: true,
    minFileSize: 1024,
    maxFileSize: 5 * 1024 * 1024,
  })
  return <Upload api={api} hint="Between 1 KB and 5 MB each" />
}

export function FileUploadControlled() {
  const [acceptedFiles, setAcceptedFiles] = useState<File[]>(() => [
    new File(["# Notes"], "notes.md", { type: "text/markdown" }),
  ])
  const api = useFileUpload({
    multiple: true,
    acceptedFiles,
    onFileChange(details) {
      setAcceptedFiles(details.acceptedFiles)
    },
  })
  return (
    <Stack>
      <Upload api={api} />
      <Row>
        <Button
          onClick={() =>
            setAcceptedFiles((files) => [
              ...files,
              new File(["Q3"], "report.txt", { type: "text/plain" }),
            ])
          }
        >
          Add report.txt
        </Button>
        <Button onClick={() => setAcceptedFiles([])}>Clear</Button>
      </Row>
    </Stack>
  )
}

export function FileUploadEvents() {
  const [last, setLast] = useState("")
  const api = useFileUpload({
    accept: "image/*",
    multiple: true,
    onFileAccept(details) {
      setLast(`accepted ${details.files.length} (${details.reason})`)
    },
    onFileReject(details) {
      setLast(`rejected ${details.files.length} (${details.reason})`)
    },
    onFileRemove(details) {
      setLast(`removed ${details.files[0]?.name} (${details.reason})`)
    },
  })
  return (
    <Stack>
      <Upload api={api} label="Images" hint="Try a non-image file too" />
      <Log label="last event" value={show(last)} />
    </Stack>
  )
}

export function FileUploadForm() {
  const [submitted, setSubmitted] = useState("")
  const fieldService = useMachine(field.machine, {
    id: useId(),
    required: true,
  })
  const fieldApi = field.connect(fieldService, normalizeProps)
  const api = useFileUpload({
    name: "resume",
    accept: "application/pdf",
    field: fieldApi,
  })
  return (
    <form
      className={styles.Form}
      onSubmit={(event) => {
        event.preventDefault()
        const { resume } = serializeForm(event.currentTarget)
        setSubmitted(resume instanceof File ? resume.name : "")
      }}
    >
      <div className={styles.Field} {...fieldApi.getRootProps()}>
        <div className={styles.Root} {...api.getRootProps()}>
          <label className={styles.Label} {...api.getLabelProps()}>
            Résumé{" "}
            <span
              className={styles.Required}
              {...fieldApi.getIndicatorProps({ type: "required" })}
            >
              *
            </span>
          </label>
          <Dropzone api={api} hint="PDF" />
          <FileList api={api} />
        </div>
        <span className={styles.Error} {...fieldApi.getErrorTextProps()}>
          Attach your résumé
        </span>
      </div>
      <Row>
        <Button type="submit">Apply</Button>
      </Row>
      <Log label="submitted" value={show(submitted)} />
    </form>
  )
}

function Thumbnail(props: { api: fileUpload.Api; file: File }) {
  const { api, file } = props
  const [url, setUrl] = useState("")
  // api is a new object each render; the URL only depends on the file
  useEffect(() => api.createFileUrl(file, setUrl), [file])
  return (
    <li className={styles.Thumbnail} {...api.getItemProps({ file })}>
      <div {...api.getItemPreviewProps({ file })}>
        {/* oxlint-disable-next-line jsx-a11y/alt-text -- the props set alt */}
        {url && <img {...api.getItemPreviewImageProps({ file, url })} />}
      </div>
      <button
        className={styles.ThumbnailRemove}
        {...api.getItemRemoveTriggerProps({ file })}
      >
        <LuX />
      </button>
    </li>
  )
}

export function FileUploadImagePreview() {
  const api = useFileUpload({ accept: "image/*", multiple: true, maxFiles: 6 })
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label className={styles.Label} {...api.getLabelProps()}>
        Gallery
      </label>
      <ul className={styles.Thumbnails} {...api.getItemGroupProps()}>
        {api.acceptedFiles.map((file, index) => (
          <Thumbnail key={`${file.name}-${index}`} api={api} file={file} />
        ))}
        {api.remainingFiles > 0 && (
          <li>
            <div
              className={styles.AddTile}
              {...api.getDropzoneProps({ disableClick: true })}
            >
              <input {...api.getHiddenInputProps()} />
              <button className={styles.AddButton} {...api.getTriggerProps()}>
                <LuImagePlus />
              </button>
            </div>
          </li>
        )}
      </ul>
      <span className={styles.Hint}>{api.remainingFiles} of 6 left</span>
    </div>
  )
}

const quota = 10 * 1024 * 1024

export function FileUploadValidate() {
  const api = useFileUpload({
    multiple: true,
    validate(file, details) {
      const errors: fileUpload.FileError[] = []
      if (!file.name.endsWith(".pdf")) errors.push("NOT_A_PDF")
      const used = details.acceptedFiles.reduce((sum, f) => sum + f.size, 0)
      if (used + file.size > quota) errors.push("OVER_QUOTA")
      return errors.length ? errors : null
    },
  })
  return <Upload api={api} label="Invoices" hint="PDFs, 10 MB in total" />
}

function UploadItem(props: { api: fileUpload.Api; file: File }) {
  const { api, file } = props
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    const step = 3 + Math.round(Math.random() * 4)
    const timer = setInterval(() => {
      setProgress((value) => {
        const next = Math.min(100, value + step)
        if (next === 100) clearInterval(timer)
        return next
      })
    }, 80)
    return () => clearInterval(timer)
  }, [file])
  const done = progress === 100
  return (
    <li className={styles.Item} {...api.getItemProps({ file })}>
      <LuFile className={styles.ItemIcon} />
      <div className={styles.ItemBody}>
        <div className={styles.ItemName} {...api.getItemNameProps({ file })}>
          {file.name}
        </div>
        <div className={styles.ItemMeta}>
          {done ? api.getFileSize(file) : `Uploading… ${progress}%`}
        </div>
        {!done && (
          <div
            className={styles.Progress}
            role="progressbar"
            aria-label={`Uploading ${file.name}`}
            aria-valuenow={progress}
          >
            <div style={{ width: `${progress}%` }} />
          </div>
        )}
      </div>
      <button
        className={styles.ItemRemove}
        {...api.getItemRemoveTriggerProps({ file })}
      >
        <LuX />
      </button>
    </li>
  )
}

export function FileUploadProgress() {
  const api = useFileUpload({ multiple: true })
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label className={styles.Label} {...api.getLabelProps()}>
        Attachments
      </label>
      <Dropzone api={api} />
      {api.acceptedFiles.length > 0 && (
        <ul className={styles.ItemGroup} {...api.getItemGroupProps()}>
          {api.acceptedFiles.map((file, index) => (
            <UploadItem key={`${file.name}-${index}`} api={api} file={file} />
          ))}
        </ul>
      )}
    </div>
  )
}

export function FileUploadButton() {
  const api = useFileUpload({ allowDrop: false, multiple: true })
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label className={styles.Label} {...api.getLabelProps()}>
        Attachments
      </label>
      <input {...api.getHiddenInputProps()} />
      <button className={styles.Button} {...api.getTriggerProps()}>
        <LuUpload /> Choose files
      </button>
      <FileList api={api} />
    </div>
  )
}

export function FileUploadReadOnly() {
  const [files] = useState(() => [
    new File(["%PDF"], "contract-signed.pdf", { type: "application/pdf" }),
  ])
  const api = useFileUpload({ readOnly: true, defaultAcceptedFiles: files })
  return <Upload api={api} label="Signed contract" />
}

export function FileUploadDirectory() {
  const api = useFileUpload({ directory: true, maxFiles: 100 })
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label className={styles.Label} {...api.getLabelProps()}>
        Project folder
      </label>
      <input {...api.getHiddenInputProps()} />
      <button className={styles.Button} {...api.getTriggerProps()}>
        <LuFolder /> Choose a folder
      </button>
      {api.acceptedFiles.length > 0 && (
        <span className={styles.Hint}>
          {api.acceptedFiles.length} files selected
        </span>
      )}
    </div>
  )
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export function FileUploadTransform() {
  const api = useFileUpload({
    multiple: true,
    transformFiles: async (files) => {
      await wait(800)
      return files.map(
        (file) =>
          new File([file], file.name.toLowerCase().replace(/\s+/g, "-"), {
            type: file.type,
          }),
      )
    },
  })
  return (
    <Stack>
      <Upload
        api={api}
        hint={api.transforming ? "Renaming…" : "Names become lowercase-dashed"}
      />
      <Log label="transforming" value={String(api.transforming)} />
    </Stack>
  )
}

function useFileUrl(api: fileUpload.Api, file: File | undefined) {
  const [url, setUrl] = useState("")
  useEffect(() => {
    if (!file) return setUrl("")
    return api.createFileUrl(file, setUrl)
    // api is a new object each render; the URL only depends on the file
  }, [file])
  return url
}

export function FileUploadSingle() {
  const api = useFileUpload({ accept: "image/*" })
  const file = api.acceptedFiles[0]
  const url = useFileUrl(api, file)
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label className={styles.Label} {...api.getLabelProps()}>
        Profile photo
      </label>
      <div className={styles.Profile}>
        <div className={styles.Avatar}>
          {file && url ? (
            // oxlint-disable-next-line jsx-a11y/alt-text -- the props set alt
            <img {...api.getItemPreviewImageProps({ file, url })} />
          ) : (
            <LuUser />
          )}
        </div>
        <input {...api.getHiddenInputProps()} />
        <button className={styles.Button} {...api.getTriggerProps()}>
          {file ? "Change" : "Upload"}
        </button>
        <button className={styles.TextButton} {...api.getClearTriggerProps()}>
          Remove
        </button>
      </div>
    </div>
  )
}

export function FileUploadOpenFromAnywhere() {
  const api = useFileUpload({ multiple: true })
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label className={styles.Label} htmlFor="composer-message">
        Message
      </label>
      <div className={styles.Composer}>
        <textarea
          id="composer-message"
          className={styles.ComposerInput}
          placeholder="Write a message"
        />
        <div className={styles.ComposerBar}>
          <button
            type="button"
            className={styles.IconButton}
            aria-label="Attach files"
            onClick={() => api.openFilePicker()}
          >
            <LuPaperclip />
          </button>
        </div>
      </div>
      <input {...api.getHiddenInputProps()} />
      <FileList api={api} />
    </div>
  )
}

export function FileUploadPageDrop() {
  const api = useFileUpload({ multiple: true, pageDropBehavior: "accept" })
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label className={styles.Label} {...api.getLabelProps()}>
        Attachments
      </label>
      <p className={styles.Hint}>
        Drag a file from your computer anywhere onto this page.
      </p>
      <div className={styles.PageOverlay} {...api.getDropzoneProps()}>
        <input {...api.getHiddenInputProps()} />
        <div className={styles.PageOverlayMessage}>
          <LuUpload />
          Drop to attach
        </div>
      </div>
      <button className={styles.Button} {...api.getTriggerProps()}>
        <LuUpload /> Choose files
      </button>
      <FileList api={api} />
    </div>
  )
}

export const fileUploadExamples = {
  FileUploadSingle,
  FileUploadOpenFromAnywhere,
  FileUploadPageDrop,
  FileUploadAccept,
  FileUploadMaxFiles,
  FileUploadFileSize,
  FileUploadControlled,
  FileUploadEvents,
  FileUploadForm,
  FileUploadImagePreview,
  FileUploadValidate,
  FileUploadProgress,
  FileUploadButton,
  FileUploadReadOnly,
  FileUploadDirectory,
  FileUploadTransform,
}
