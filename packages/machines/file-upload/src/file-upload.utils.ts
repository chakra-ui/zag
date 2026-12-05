import type { Params } from "@zag-js/core"
import { getEventTarget, getWindow } from "@zag-js/dom-query"
import { createFileTypeValidator, getFileKey, isFileEqual, isValidFileSize, type FileError } from "@zag-js/utils/file"
import { mergeWithDefault } from "@zag-js/utils/object"
import type { Required } from "@zag-js/types"
import { defaultTranslations } from "./file-upload.translations"
import type { FileChangeReason, FileRejection, FileUploadSchema, IntlTranslations } from "./file-upload.types"

export function isEventWithFiles(event: Pick<DragEvent, "dataTransfer" | "target">) {
  const target = getEventTarget<Element>(event)
  if (!event.dataTransfer) return !!target && "files" in target
  return event.dataTransfer.types.some((type) => {
    return type === "Files" || type === "application/x-moz-file"
  })
}

export function isFilesWithinRange(ctx: Params<FileUploadSchema>, incomingCount: number, currentAcceptedFiles: File[]) {
  const { computed } = ctx
  if (!computed("multiple")) return incomingCount <= 1
  return incomingCount + currentAcceptedFiles.length <= computed("maxFiles")
}

export function getEventFiles(
  ctx: Params<FileUploadSchema>,
  files: File[],
  currentAcceptedFiles: File[] = [],
  currentRejectedFiles: FileRejection[] = [],
) {
  const { prop, computed } = ctx
  const acceptedFiles: File[] = []
  const rejectedFiles: FileRejection[] = []

  const validateParams = {
    acceptedFiles: currentAcceptedFiles,
    rejectedFiles: currentRejectedFiles,
  }

  const acceptedKeys = new Set(currentAcceptedFiles.map(getFileKey))

  const isValidFileType = createFileTypeValidator(computed("acceptAttr"))
  const minFileSize = prop("minFileSize")
  const maxFileSize = prop("maxFileSize")
  const validate = prop("validate")

  files.forEach((file) => {
    const [accepted, acceptError] = isValidFileType(file)
    const [sizeMatch, sizeError] = isValidFileSize(file, minFileSize, maxFileSize)

    const fileKey = getFileKey(file)
    const isDuplicate = acceptedKeys.has(fileKey)

    const validateErrors = validate?.(file, validateParams)

    const valid = validateErrors ? validateErrors.length === 0 : true

    if (accepted && sizeMatch && valid && !isDuplicate) {
      acceptedFiles.push(file)
      acceptedKeys.add(fileKey)
    } else {
      const errors: FileError[] = []
      if (acceptError) errors.push(acceptError)
      if (sizeError) errors.push(sizeError)
      if (isDuplicate) errors.push("FILE_EXISTS")
      if (!valid) errors.push(...(validateErrors ?? []))
      rejectedFiles.push({ file, errors: Array.from(new Set(errors)) })
    }
  })

  // the files that fit are kept in order; a single file replaces the one there
  const room = computed("multiple") ? Math.max(0, computed("maxFiles") - currentAcceptedFiles.length) : 1
  acceptedFiles.splice(room).forEach((file) => {
    rejectedFiles.push({ file, errors: ["TOO_MANY_FILES"] })
  })

  return {
    acceptedFiles,
    rejectedFiles,
  }
}

const sameFileList = (list: FileList | null, files: File[]) =>
  !!list && list.length === files.length && files.every((file, i) => list[i] === file)

/** Returns whether the input changed */
export function setInputFiles(inputEl: HTMLInputElement, files: File[]) {
  if (sameFileList(inputEl.files, files)) return false
  const win = getWindow(inputEl)
  try {
    if ("DataTransfer" in win) {
      const dataTransfer = new win.DataTransfer()
      files.forEach((file) => {
        dataTransfer.items.add(file)
      })
      inputEl.files = dataTransfer.files
    }
  } catch {
    // do nothing
  }
  return true
}

export function announce(
  ctx: Params<FileUploadSchema>,
  getMessage: (translations: Required<IntlTranslations>) => string,
) {
  const translations = mergeWithDefault(defaultTranslations, ctx.prop("translations"))
  const message = getMessage(translations)
  if (message) ctx.refs.get("liveRegion")?.announce(message)
}

interface NextFiles {
  acceptedFiles?: File[] | undefined
  rejectedFiles?: FileRejection[] | undefined
  /** Report rejections even when they match the last ones */
  incoming?: boolean | undefined
}

export const sameFiles = (a: File[], b: File[]) =>
  a.length === b.length && a.every((file, i) => isFileEqual(file, b[i]))

export const sameRejections = (a: FileRejection[], b: FileRejection[]) =>
  a.length === b.length && a.every((item, i) => isFileEqual(item.file, b[i].file))

export function commitFiles(ctx: Params<FileUploadSchema>, next: NextFiles, reason: FileChangeReason) {
  const { context, prop } = ctx
  const prevAccepted = context.get("acceptedFiles")
  const prevRejected = context.get("rejectedFiles")
  const acceptedFiles = next.acceptedFiles ?? prevAccepted
  const rejectedFiles = next.rejectedFiles ?? prevRejected

  const acceptedChanged = !sameFiles(prevAccepted, acceptedFiles)
  const rejectedChanged = !sameRejections(prevRejected, rejectedFiles)
  const newlyRejected = next.incoming ? rejectedFiles : []
  if (!acceptedChanged && !rejectedChanged && !newlyRejected.length) return

  context.set("acceptedFiles", acceptedFiles)
  context.set("rejectedFiles", rejectedFiles)

  if (acceptedChanged) {
    const prevKeys = new Set(prevAccepted.map(getFileKey))
    const nextKeys = new Set(acceptedFiles.map(getFileKey))
    const removed = prevAccepted.filter((file) => !nextKeys.has(getFileKey(file)))
    const added = acceptedFiles.filter((file) => !prevKeys.has(getFileKey(file)))
    if (removed.length) prop("onFileRemove")?.({ files: removed, reason })
    if (added.length) prop("onFileAccept")?.({ files: added, reason })
  }
  if (newlyRejected.length) prop("onFileReject")?.({ files: newlyRejected, reason })

  prop("onFileChange")?.({ acceptedFiles, rejectedFiles, reason })
}
