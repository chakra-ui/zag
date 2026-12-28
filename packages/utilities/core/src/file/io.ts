export function dataURItoBlob(uri: string): Blob {
  const [header, data] = uri.split(",")
  const binary = atob(data)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return new Blob([bytes.buffer], { type: header.split(":")[1].split(";")[0] })
}

export const getFileDataUrl = (file: File | Blob) =>
  new Promise<string | undefined>((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => {
      reader.abort()
      reject(new Error("There was an error reading a file"))
    }
    reader.onloadend = () => {
      const { result } = reader
      if (result instanceof ArrayBuffer) reject(new Error("Expected DataURL as string from Blob/File, got ArrayBuffer"))
      else resolve(result || undefined)
    }
    reader.readAsDataURL(file)
  })

export interface DownloadFileOptions {
  /**
   * The name of the file
   */
  name?: string | undefined
  /**
   * The MIME type of the file
   */
  type: string
  /**
   * The file contents
   */
  file: File | Blob | string
  /**
   * The window environment
   */
  win?: typeof window | undefined
  /**
   * Whether to add a BOM (Byte Order Mark) to the file.
   * Useful for CSV files.
   */
  appendBOM?: boolean | undefined
  /**
   * The timeout in milliseconds to revoke the object URL.
   * This is a safeguard for when the browser has not finished reading the
   * file data from memory before the URL is revoked.
   * @default 0
   */
  revokeTimeout?: number | undefined
}

const BOM_REGEX = /^\s*(?:text\/\S*|application\/xml|\S*\/\S*\+xml)\s*;.*charset\s*=\s*utf-8/i
const MAC_REGEX = /Macintosh/
const APPLE_WEBKIT_REGEX = /AppleWebKit/
const SAFARI_REGEX = /Safari/

function getBlob(blobOrString: Blob | File | string, type: string, appendBOM?: boolean) {
  let blob = typeof blobOrString === "string" ? new Blob([blobOrString], { type }) : blobOrString
  if (appendBOM && BOM_REGEX.test(blob.type)) {
    return new Blob([String.fromCharCode(0xfeff), blob], { type: blob.type })
  }
  return blob
}

function isMSEdge(win: any): win is Window & { navigator: { msSaveOrOpenBlob: Function } } {
  return Boolean(win.navigator && win.navigator.msSaveOrOpenBlob)
}

function isWebView(win: Window) {
  return (
    win.navigator &&
    MAC_REGEX.test(win.navigator.userAgent) &&
    APPLE_WEBKIT_REGEX.test(win.navigator.userAgent) &&
    !SAFARI_REGEX.test(win.navigator.userAgent)
  )
}

export function downloadFile(options: DownloadFileOptions) {
  const { file, win = window, type, name, appendBOM, revokeTimeout = 0 } = options

  const doc = win.document

  const blob = getBlob(file, type, appendBOM)
  const fileName = (file instanceof File ? name || file.name : name) || "file-download"

  if (isMSEdge(win)) {
    win.navigator.msSaveOrOpenBlob(blob, fileName)
    return
  }

  const isMacOSWebView = isWebView(win)

  const anchor = doc.createElement("a")
  const canUseDownload = "download" in anchor && !isMacOSWebView

  if (canUseDownload) {
    const url = win.URL.createObjectURL(blob)
    anchor.href = url
    anchor.rel = "noopener"
    anchor.download = fileName
    anchor.style.display = "none"

    doc.body.appendChild(anchor)
    anchor.dispatchEvent(new win.MouseEvent("click"))

    setTimeout(() => {
      win.URL.revokeObjectURL(url)
      anchor.remove()
    }, revokeTimeout)

    return
  }

  const url = win.URL.createObjectURL(blob)
  const popup = win.open(url, "_blank")
  if (!popup) {
    win.location.href = url
  }

  setTimeout(() => {
    win.URL.revokeObjectURL(url)
  }, revokeTimeout)
}

const getItemEntry = (item: any): FileSystemEntry | null =>
  typeof item.getAsEntry === "function"
    ? item.getAsEntry()
    : typeof item.webkitGetAsEntry === "function"
      ? item.webkitGetAsEntry()
      : null

const addRelativePath = (file: File, path: string) => {
  Object.defineProperty(file, "relativePath", { value: path ? `${path}/${file.name}` : file.name })
  return file
}

/** Reads a file entry, recording where it sits under the dropped folder. A file that can't be read is null. */
const readFileEntry = (entry: FileSystemFileEntry, path: string) =>
  new Promise<File | null>((resolve) => {
    entry.file(
      (file) => resolve(addRelativePath(file, path)),
      () => resolve(null),
    )
  })

// a dropped folder can hold far more than anyone means to upload
const MAX_FOLDER_FILES = 1000

interface Budget {
  remaining: number
}

/** Whether a value is a `File`, including one from another frame */
export const isFile = (value: unknown): value is File => Object.prototype.toString.call(value) === "[object File]"

/** The files a drop carries, read right away. Dropped folders are skipped. */
export const getDroppedFiles = (items: DataTransferItemList): File[] =>
  Array.from(items).flatMap((item) => {
    if (item.kind !== "file" || getItemEntry(item)?.isDirectory) return []
    const file = item.getAsFile()
    return file ? [addRelativePath(file, "")] : []
  })

export const getFileEntries = (items: DataTransferItemList, traverseDirectories: boolean | undefined) => {
  const budget: Budget = { remaining: MAX_FOLDER_FILES }
  return Promise.all(
    Array.from(items)
      .filter((item) => item.kind === "file")
      .map((item) => {
        const entry = getItemEntry(item)
        // no entry in some webviews
        if (!entry) {
          const file = item.getAsFile()
          return file ? Promise.resolve(addRelativePath(file, "")) : null
        }
        if (entry.isDirectory && traverseDirectories) {
          return getDirectoryFiles((entry as FileSystemDirectoryEntry).createReader(), entry.name, budget)
        }
        if (!entry.isFile) return undefined
        if (typeof item.getAsFile === "function") {
          const file = item.getAsFile()
          return Promise.resolve(file ? addRelativePath(file, "") : null)
        }
        return readFileEntry(entry as FileSystemFileEntry, "")
      })
      .filter((b) => b),
  )
}

const SYSTEM_FILES = new Set([".DS_Store", "Thumbs.db", "desktop.ini"])

/** The files of a folder and its subfolders, as one flat list. What can't be read is skipped. */
const getDirectoryFiles = (
  reader: FileSystemDirectoryReader,
  path: string,
  budget: Budget,
): Promise<Array<File | null>> =>
  new Promise((resolve) => {
    const batches: Promise<Array<File | null | Array<File | null>>>[] = []
    const done = () => resolve(Promise.all(batches).then((entries) => entries.flat(2)))
    const readDirectoryEntries = () => {
      reader.readEntries((entries) => {
        if (entries.length === 0 || budget.remaining <= 0) {
          done()
          return
        }
        const promises = entries
          .map((entry) => {
            if (!entry) return null
            if (entry.isDirectory) {
              const subPath = `${path}/${entry.name}`
              return getDirectoryFiles((entry as FileSystemDirectoryEntry).createReader(), subPath, budget)
            }
            if (!entry.isFile || SYSTEM_FILES.has(entry.name) || budget.remaining <= 0) return null
            budget.remaining--
            return readFileEntry(entry as FileSystemFileEntry, path)
          })
          .filter((b) => b)
        batches.push(Promise.all(promises))
        readDirectoryEntries()
      }, done)
    }
    readDirectoryEntries()
  })

/** The file count and types a drag carries, as far as the browser exposes them */
export function getDragDetails(dataTransfer: DataTransfer) {
  const items = Array.from(dataTransfer.items).filter((item) => item.kind === "file")
  return { count: items.length, types: items.map((item) => item.type) }
}

/** Reads a drop's files: plain files right away, folders asynchronously */
export function readDroppedFiles(
  dataTransfer: DataTransfer,
  directory: boolean | undefined,
  fn: (files: File[]) => void,
) {
  if (!directory) return fn(getDroppedFiles(dataTransfer.items))
  getFileEntries(dataTransfer.items, true).then((entries) => fn(entries.flat().filter(isFile)))
}
