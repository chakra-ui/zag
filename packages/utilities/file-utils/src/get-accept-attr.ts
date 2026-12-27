const MIME_TYPE_REGEX = /\w+\/(\*|[-+.\w]+)/
const EXTENSION_REGEX = /\.\w+$/

const isMIMEType = (v: string) => v === "*/*" || MIME_TYPE_REGEX.test(v)
const isExt = (v: string) => EXTENSION_REGEX.test(v)
const isValidMIME = (v: string) => isMIMEType(v) || isExt(v)

export function getAcceptAttrString(accept: Record<string, string[]> | string | string[] | undefined) {
  if (accept == null) return

  if (typeof accept === "string") {
    return accept
  }

  if (Array.isArray(accept)) {
    return accept.filter(isValidMIME).join(",")
  }

  return Object.entries(accept)
    .reduce((a, [mimeType, ext]) => [...a, mimeType, ...ext], [] as string[])
    .filter(isValidMIME)
    .join(",")
}
