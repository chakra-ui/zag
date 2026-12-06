import { EccMap, encodeSegments, makeBytes, makeSegments } from "./qrcode"
import type { QrCodeGenerateData, QrCodeGenerateOptions, QrCodeGenerateResult } from "./types"
import { QrCodeDataType } from "./types"

export function encode(data: QrCodeGenerateData, options: QrCodeGenerateOptions = {}): QrCodeGenerateResult {
  const { ecc = "L", boostEcc = false, minVersion = 1, maxVersion = 40, maskPattern = -1, border = 1 } = options
  const invert = !!options.invert

  let segments
  if (typeof data === "string") segments = makeSegments(data)
  else if (Array.isArray(data)) segments = [makeBytes(data)]
  else throw new TypeError(`QR codes encode a string or bytes, got: ${typeof data}`)

  const qr = encodeSegments(segments, EccMap[ecc], minVersion, maxVersion, maskPattern, boostEcc)

  const size = qr.size + border * 2
  const rows: boolean[][] = []
  const types: QrCodeDataType[][] = []

  for (let y = 0; y < size; y++) {
    const row: boolean[] = []
    const typeRow: QrCodeDataType[] = []
    const qy = y - border
    for (let x = 0; x < size; x++) {
      const qx = x - border
      const inside = qx >= 0 && qy >= 0 && qx < qr.size && qy < qr.size
      const index = qy * qr.size + qx
      row.push((inside && qr.modules[index] === 1) !== invert)
      typeRow.push(inside ? (qr.types[index] as QrCodeDataType) : QrCodeDataType.Border)
    }
    rows.push(row)
    types.push(typeRow)
  }

  return { version: qr.version, size, maskPattern: qr.mask, data: rows, types }
}
