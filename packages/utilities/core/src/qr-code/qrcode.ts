import { QrCodeDataType } from "./types"

type Ecc = readonly [ordinal: number, formatBits: number]
type Mode = readonly [modeBits: number, countBits1: number, countBits2: number, countBits3: number]

interface Segment {
  mode: Mode
  numChars: number
  bits: number[]
}

export interface QrCode {
  version: number
  size: number
  mask: number
  /** Row-major, 1 for dark */
  modules: Uint8Array
  /** Row-major `QrCodeDataType` of each module */
  types: Int8Array
}

const LOW: Ecc = [0, 1]
const MEDIUM: Ecc = [1, 0]
const QUARTILE: Ecc = [2, 3]
const HIGH: Ecc = [3, 2]

export const EccMap = { L: LOW, M: MEDIUM, Q: QUARTILE, H: HIGH }

const MODE_NUMERIC: Mode = [1, 10, 12, 14]
const MODE_ALPHANUMERIC: Mode = [2, 9, 11, 13]
const MODE_BYTE: Mode = [4, 8, 16, 16]

const NUMERIC_REGEX = /^\d*$/
const ALPHANUMERIC_REGEX = /^[A-Z0-9 $%*+./:-]*$/
const ALPHANUMERIC_CHARSET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:"

// Indexed by ecc ordinal, then version (index 0 unused)
const ECC_CODEWORDS_PER_BLOCK = [
  [
    -1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30,
    30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
  ],
  [
    -1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28,
    28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28,
  ],
  [
    -1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30,
    30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
  ],
  [
    -1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30,
    30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
  ],
]

const NUM_ERROR_CORRECTION_BLOCKS = [
  [
    -1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19,
    19, 20, 21, 22, 24, 25,
  ],
  [
    -1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31,
    33, 35, 37, 38, 40, 43, 45, 47, 49,
  ],
  [
    -1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43,
    45, 48, 51, 53, 56, 59, 62, 65, 68,
  ],
  [
    -1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48,
    51, 54, 57, 60, 63, 66, 70, 74, 77, 81,
  ],
]

const MASKS: Array<(x: number, y: number) => boolean> = [
  (x, y) => (x + y) % 2 === 0,
  (_, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
]

/* -----------------------------------------------------------------------------
 * Segments
 * -----------------------------------------------------------------------------*/

function appendBits(value: number, length: number, bits: number[]) {
  for (let i = length - 1; i >= 0; i--) bits.push((value >>> i) & 1)
}

export function makeBytes(data: ArrayLike<number>): Segment {
  const bits: number[] = []
  for (let i = 0; i < data.length; i++) {
    if (data[i] >>> 8 !== 0) throw new RangeError("Value out of range")
    appendBits(data[i], 8, bits)
  }
  return { mode: MODE_BYTE, numChars: data.length, bits }
}

function makeNumeric(digits: string): Segment {
  const bits: number[] = []
  for (let i = 0; i < digits.length; i += 3) {
    const chunk = digits.substring(i, i + 3)
    appendBits(Number.parseInt(chunk, 10), chunk.length * 3 + 1, bits)
  }
  return { mode: MODE_NUMERIC, numChars: digits.length, bits }
}

function makeAlphanumeric(text: string): Segment {
  const bits: number[] = []
  let i = 0
  for (; i + 2 <= text.length; i += 2) {
    const pair = ALPHANUMERIC_CHARSET.indexOf(text[i]) * 45 + ALPHANUMERIC_CHARSET.indexOf(text[i + 1])
    appendBits(pair, 11, bits)
  }
  if (i < text.length) appendBits(ALPHANUMERIC_CHARSET.indexOf(text[i]), 6, bits)
  return { mode: MODE_ALPHANUMERIC, numChars: text.length, bits }
}

export function makeSegments(text: string): Segment[] {
  if (text === "") return []
  if (NUMERIC_REGEX.test(text)) return [makeNumeric(text)]
  if (ALPHANUMERIC_REGEX.test(text)) return [makeAlphanumeric(text)]
  return [makeBytes(new TextEncoder().encode(text))]
}

function getCountBits(mode: Mode, version: number) {
  return mode[Math.floor((version + 7) / 17) + 1]
}

function getTotalBits(segments: Segment[], version: number) {
  let total = 0
  for (const segment of segments) {
    const countBits = getCountBits(segment.mode, version)
    if (segment.numChars >= 1 << countBits) return Number.POSITIVE_INFINITY
    total += 4 + countBits + segment.bits.length
  }
  return total
}

/* -----------------------------------------------------------------------------
 * Capacity
 * -----------------------------------------------------------------------------*/

function getNumRawDataModules(version: number) {
  let result = (16 * version + 128) * version + 64
  if (version >= 2) {
    const numAlign = Math.floor(version / 7) + 2
    result -= (25 * numAlign - 10) * numAlign - 55
    if (version >= 7) result -= 36
  }
  return result
}

function getNumDataCodewords(version: number, ecc: Ecc) {
  return (
    Math.floor(getNumRawDataModules(version) / 8) -
    ECC_CODEWORDS_PER_BLOCK[ecc[0]][version] * NUM_ERROR_CORRECTION_BLOCKS[ecc[0]][version]
  )
}

/* -----------------------------------------------------------------------------
 * Reed-Solomon over GF(2^8/0x11D)
 * -----------------------------------------------------------------------------*/

let GF_EXP: Uint8Array | undefined
let GF_LOG: Uint8Array | undefined

function gfMultiply(x: number, y: number) {
  if (!GF_EXP || !GF_LOG) {
    GF_EXP = new Uint8Array(510)
    GF_LOG = new Uint8Array(256)
    for (let i = 0, value = 1; i < 255; i++) {
      GF_EXP[i] = GF_EXP[i + 255] = value
      GF_LOG[value] = i
      value = (value << 1) ^ (value & 0x80 ? 0x11d : 0)
    }
  }
  return x === 0 || y === 0 ? 0 : GF_EXP[GF_LOG[x] + GF_LOG[y]]
}

function getDivisor(degree: number) {
  const result = new Uint8Array(degree)
  result[degree - 1] = 1
  let root = 1
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      result[j] = gfMultiply(result[j], root)
      if (j + 1 < degree) result[j] ^= result[j + 1]
    }
    root = gfMultiply(root, 2)
  }
  return result
}

function getRemainder(data: ArrayLike<number>, divisor: Uint8Array) {
  const result = new Uint8Array(divisor.length)
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ result[0]
    result.copyWithin(0, 1)
    result[result.length - 1] = 0
    for (let j = 0; j < divisor.length; j++) result[j] ^= gfMultiply(divisor[j], factor)
  }
  return result
}

function addEccAndInterleave(data: number[], version: number, ecc: Ecc) {
  const numBlocks = NUM_ERROR_CORRECTION_BLOCKS[ecc[0]][version]
  const blockEccLength = ECC_CODEWORDS_PER_BLOCK[ecc[0]][version]
  const rawCodewords = Math.floor(getNumRawDataModules(version) / 8)
  const numShortBlocks = numBlocks - (rawCodewords % numBlocks)
  const shortBlockLength = Math.floor(rawCodewords / numBlocks)
  const divisor = getDivisor(blockEccLength)

  const blocks: number[][] = []
  for (let i = 0, k = 0; i < numBlocks; i++) {
    const block = data.slice(k, k + shortBlockLength - blockEccLength + (i < numShortBlocks ? 0 : 1))
    k += block.length
    const remainder = getRemainder(block, divisor)
    if (i < numShortBlocks) block.push(0)
    for (let j = 0; j < remainder.length; j++) block.push(remainder[j])
    blocks.push(block)
  }

  // Interleave, skipping the padding byte of short blocks
  const result: number[] = []
  for (let i = 0; i < blocks[0].length; i++) {
    for (let j = 0; j < blocks.length; j++) {
      if (i !== shortBlockLength - blockEccLength || j >= numShortBlocks) result.push(blocks[j][i])
    }
  }
  return result
}

/* -----------------------------------------------------------------------------
 * Drawing
 * -----------------------------------------------------------------------------*/

function createQrCode(version: number, ecc: Ecc, codewords: number[], mask: number): QrCode {
  const size = version * 4 + 17
  const modules = new Uint8Array(size * size)
  const types = new Int8Array(size * size)

  function setFunction(x: number, y: number, dark: boolean, type: QrCodeDataType = QrCodeDataType.Function) {
    modules[y * size + x] = dark ? 1 : 0
    types[y * size + x] = type
  }

  function drawFormatBits(mask: number) {
    const data = (ecc[1] << 3) | mask
    let rem = data
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537)
    const bits = ((data << 10) | rem) ^ 0x5412
    const bit = (i: number) => ((bits >>> i) & 1) !== 0

    for (let i = 0; i <= 5; i++) setFunction(8, i, bit(i))
    setFunction(8, 7, bit(6))
    setFunction(8, 8, bit(7))
    setFunction(7, 8, bit(8))
    for (let i = 9; i < 15; i++) setFunction(14 - i, 8, bit(i))

    for (let i = 0; i < 8; i++) setFunction(size - 1 - i, 8, bit(i))
    for (let i = 8; i < 15; i++) setFunction(8, size - 15 + i, bit(i))
    setFunction(8, size - 8, true)
  }

  function drawFinder(cx: number, cy: number) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx
        const y = cy + dy
        if (x < 0 || x >= size || y < 0 || y >= size) continue
        const dist = Math.max(Math.abs(dx), Math.abs(dy))
        setFunction(x, y, dist !== 2 && dist !== 4, QrCodeDataType.Position)
      }
    }
  }

  function drawAlignment(cx: number, cy: number) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        setFunction(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1, QrCodeDataType.Alignment)
      }
    }
  }

  function applyMask(mask: number) {
    const invert = MASKS[mask]
    for (let y = 0, i = 0; y < size; y++) {
      for (let x = 0; x < size; x++, i++) {
        if (types[i] === QrCodeDataType.Data && invert(x, y)) modules[i] ^= 1
      }
    }
  }

  // Timing patterns
  for (let i = 0; i < size; i++) {
    setFunction(6, i, i % 2 === 0, QrCodeDataType.Timing)
    setFunction(i, 6, i % 2 === 0, QrCodeDataType.Timing)
  }

  drawFinder(3, 3)
  drawFinder(size - 4, 3)
  drawFinder(3, size - 4)

  const alignment = getAlignmentPositions(version, size)
  const last = alignment.length - 1
  for (let i = 0; i <= last; i++) {
    for (let j = 0; j <= last; j++) {
      const onFinder = (i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)
      if (!onFinder) drawAlignment(alignment[i], alignment[j])
    }
  }

  drawFormatBits(0)

  if (version >= 7) {
    let rem = version
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25)
    const bits = (version << 12) | rem
    for (let i = 0; i < 18; i++) {
      const dark = ((bits >>> i) & 1) !== 0
      const a = size - 11 + (i % 3)
      const b = Math.floor(i / 3)
      setFunction(a, b, dark)
      setFunction(b, a, dark)
    }
  }

  // Zigzag the codewords into the data modules
  const allCodewords = addEccAndInterleave(codewords, version, ecc)
  const totalBits = allCodewords.length * 8
  for (let right = size - 1, i = 0; right >= 1; right -= 2) {
    if (right === 6) right = 5
    const upward = ((right + 1) & 2) === 0
    for (let vert = 0; vert < size; vert++) {
      const y = upward ? size - 1 - vert : vert
      for (let j = 0; j < 2; j++) {
        const index = y * size + right - j
        if (types[index] !== QrCodeDataType.Data || i >= totalBits) continue
        modules[index] = (allCodewords[i >>> 3] >>> (7 - (i & 7))) & 1
        i++
      }
    }
  }

  if (mask === -1) {
    // Restoring a copy is cheaper than undoing each mask
    const unmasked = modules.slice()
    let minPenalty = Number.POSITIVE_INFINITY
    for (let i = 0; i < 8; i++) {
      modules.set(unmasked)
      applyMask(i)
      drawFormatBits(i)
      const penalty = getPenaltyScore(modules, size)
      if (penalty < minPenalty) {
        mask = i
        minPenalty = penalty
      }
    }
    modules.set(unmasked)
  }

  applyMask(mask)
  drawFormatBits(mask)

  return { version, size, mask, modules, types }
}

function getAlignmentPositions(version: number, size: number) {
  if (version === 1) return []
  const count = Math.floor(version / 7) + 2
  const step = version === 32 ? 26 : Math.ceil((version * 4 + 4) / (count * 2 - 2)) * 2
  const result = [6]
  for (let pos = size - 7; result.length < count; pos -= step) result.splice(1, 0, pos)
  return result
}

/* -----------------------------------------------------------------------------
 * Mask penalty
 * -----------------------------------------------------------------------------*/

const PENALTY_N1 = 3
const PENALTY_N2 = 3
const PENALTY_N3 = 40
const PENALTY_N4 = 10

// Last seven run lengths, newest first
const runs = new Int32Array(7)

function addRun(length: number, size: number) {
  if (runs[0] === 0) length += size
  for (let i = 6; i > 0; i--) runs[i] = runs[i - 1]
  runs[0] = length
}

function countFinderLike() {
  const n = runs[1]
  const core = n > 0 && runs[2] === n && runs[3] === n * 3 && runs[4] === n && runs[5] === n
  if (!core) return 0
  return (runs[0] >= n * 4 && runs[6] >= n ? 1 : 0) + (runs[6] >= n * 4 && runs[0] >= n ? 1 : 0)
}

function finishLine(dark: number, length: number, size: number) {
  if (dark) {
    addRun(length, size)
    length = 0
  }
  addRun(length + size, size)
  return countFinderLike()
}

function getPenaltyScore(modules: Uint8Array, size: number) {
  let result = 0

  // Same-color runs and finder-like patterns, first in rows (stride 1), then in columns (stride size)
  for (let pass = 0; pass < 2; pass++) {
    const lineStep = pass === 0 ? size : 1
    const cellStep = pass === 0 ? 1 : size
    for (let line = 0; line < size; line++) {
      runs.fill(0)
      let color = 0
      let length = 0
      for (let cell = 0, i = line * lineStep; cell < size; cell++, i += cellStep) {
        if (modules[i] === color) {
          length++
          if (length === 5) result += PENALTY_N1
          else if (length > 5) result++
        } else {
          addRun(length, size)
          if (!color) result += countFinderLike() * PENALTY_N3
          color = modules[i]
          length = 1
        }
      }
      result += finishLine(color, length, size) * PENALTY_N3
    }
  }

  // 2x2 blocks of one color
  for (let y = 0; y < size - 1; y++) {
    for (let x = 0, i = y * size; x < size - 1; x++, i++) {
      const color = modules[i]
      if (color === modules[i + 1] && color === modules[i + size] && color === modules[i + size + 1]) {
        result += PENALTY_N2
      }
    }
  }

  // Balance of dark and light modules
  let dark = 0
  for (let i = 0; i < modules.length; i++) dark += modules[i]
  const total = size * size
  result += (Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * PENALTY_N4

  return result
}

/* -----------------------------------------------------------------------------
 * Encoding
 * -----------------------------------------------------------------------------*/

export function encodeSegments(
  segments: Segment[],
  ecc: Ecc,
  minVersion = 1,
  maxVersion = 40,
  mask = -1,
  boostEcc = true,
): QrCode {
  if (!(minVersion >= 1 && minVersion <= maxVersion && maxVersion <= 40) || mask < -1 || mask > 7) {
    throw new RangeError("Invalid value")
  }

  let version = minVersion
  let usedBits = getTotalBits(segments, version)
  while (usedBits > getNumDataCodewords(version, ecc) * 8) {
    if (version >= maxVersion) throw new RangeError("Data too long")
    version++
    usedBits = getTotalBits(segments, version)
  }

  if (boostEcc) {
    for (const next of [MEDIUM, QUARTILE, HIGH]) {
      if (usedBits <= getNumDataCodewords(version, next) * 8) ecc = next
    }
  }

  const bits: number[] = []
  for (const segment of segments) {
    appendBits(segment.mode[0], 4, bits)
    appendBits(segment.numChars, getCountBits(segment.mode, version), bits)
    for (const bit of segment.bits) bits.push(bit)
  }

  // Terminator, byte alignment, then alternating pad bytes
  const capacity = getNumDataCodewords(version, ecc) * 8
  appendBits(0, Math.min(4, capacity - bits.length), bits)
  appendBits(0, (8 - (bits.length % 8)) % 8, bits)
  for (let pad = 0xec; bits.length < capacity; pad ^= 0xec ^ 0x11) appendBits(pad, 8, bits)

  const codewords: number[] = Array.from({ length: bits.length / 8 }, () => 0)
  for (let i = 0; i < bits.length; i++) codewords[i >>> 3] |= bits[i] << (7 - (i & 7))

  return createQrCode(version, ecc, codewords, mask)
}
