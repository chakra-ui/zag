import { getNumberFormat } from "@zag-js/utils/i18n"

/* -----------------------------------------------------------------------------
 * Format options
 * -----------------------------------------------------------------------------*/

/** Equal keys mean the same formatter */
export function stableOptionsKey(locale: string, options: Intl.NumberFormatOptions | undefined) {
  return options ? locale + JSON.stringify(Object.entries(options).sort()) : locale
}

/* -----------------------------------------------------------------------------
 * Locale digit glyphs
 * -----------------------------------------------------------------------------*/

const glyphCache = new Map<string, string[]>()

export function getDigitGlyphs(locale: string): string[] {
  const cached = glyphCache.get(locale)
  if (cached) return cached

  const formatter = getNumberFormat(locale, { useGrouping: false })
  const glyphs = Array.from({ length: 10 }, (_, digit) => formatter.format(digit))
  glyphCache.set(locale, glyphs)
  return glyphs
}

function parseDigitGlyph(char: string, glyphs: string[]): number {
  const index = glyphs.indexOf(char)
  if (index !== -1) return index
  const fallback = Number(char)
  return Number.isNaN(fallback) ? 0 : fallback
}

export interface DigitCell {
  /** Position in the strip; use it as the key. */
  index: number
  /** The digit this cell shows, `0-9`. */
  digit: number
  /** The locale glyph for `digit`. */
  glyph: string
}

const stripCache = new Map<string, readonly DigitCell[]>()

/** `cycles` repetitions of 0-9, shared by every digit. */
export function getDigitCells(locale: string, cycles: number): readonly DigitCell[] {
  const key = `${locale}:${cycles}`
  const cached = stripCache.get(key)
  if (cached) return cached

  const glyphs = getDigitGlyphs(locale)
  const strip: DigitCell[] = []
  for (let index = 0; index < getStripSize(cycles); index++) {
    const digit = index % 10
    strip.push({ index, digit, glyph: glyphs[digit] })
  }

  const frozen = Object.freeze(strip)
  stripCache.set(key, frozen)
  return frozen
}

/* -----------------------------------------------------------------------------
 * Segment model
 * -----------------------------------------------------------------------------*/

export type SegmentPresence = "entering" | "exiting"

export interface DigitSegment {
  kind: "digit"
  /** Decimal place: `0` is the ones digit. */
  place: number
  digit: number
  key: string
  presence?: SegmentPresence | undefined
}

export interface SymbolSegment {
  kind: "symbol"
  type: Intl.NumberFormatPartTypes
  value: string
  key: string
  presence?: SegmentPresence | undefined
}

export type Segment = DigitSegment | SymbolSegment

export const isDigitSegment = (segment: Segment): segment is DigitSegment => segment.kind === "digit"
export const isSymbolSegment = (segment: Segment): segment is SymbolSegment => segment.kind === "symbol"

/** A group separator keys off the digit to its left, so they enter together. */
function toSegments(parts: Intl.NumberFormatPart[], glyphs: string[]): Segment[] {
  const totalIntegerDigits = parts.reduce((sum, part) => (part.type === "integer" ? sum + part.value.length : sum), 0)

  let integerPlace = totalIntegerDigits - 1
  let fractionPlace = -1
  const occurrences = new Map<string, number>()

  const result: Segment[] = []

  for (const part of parts) {
    if (part.type === "integer") {
      for (const char of part.value) {
        const digit = parseDigitGlyph(char, glyphs)
        result.push({ kind: "digit", place: integerPlace, digit, key: `digit:${integerPlace}` })
        integerPlace--
      }
      continue
    }

    if (part.type === "fraction") {
      for (const char of part.value) {
        const digit = parseDigitGlyph(char, glyphs)
        result.push({ kind: "digit", place: fractionPlace, digit, key: `digit:${fractionPlace}` })
        fractionPlace--
      }
      continue
    }

    if (part.type === "group") {
      result.push({ kind: "symbol", type: part.type, value: part.value, key: `group:${integerPlace + 1}` })
      continue
    }

    const occurrenceIndex = occurrences.get(part.type) ?? 0
    occurrences.set(part.type, occurrenceIndex + 1)
    result.push({ kind: "symbol", type: part.type, value: part.value, key: `${part.type}:${occurrenceIndex}` })
  }

  return result
}

/** Equal signatures mean the DOM shape is unchanged. */
export function getSignature(segments: Segment[]): string {
  const runs: string[] = []
  let currentKind: string | null = null
  let count = 0

  for (const segment of segments) {
    const kind = segment.kind === "digit" ? (segment.place >= 0 ? "integer" : "fraction") : segment.type
    if (kind === currentKind) {
      count++
    } else {
      if (currentKind) runs.push(`${currentKind}${count}`)
      currentKind = kind
      count = 1
    }
  }
  if (currentKind) runs.push(`${currentKind}${count}`)

  return runs.join(":")
}

export interface RenderResult {
  segments: Segment[]
  signature: string
  valueText: string
  places: number[]
}

interface RenderOptions {
  value: number
  locale: string
  formatOptions?: Intl.NumberFormatOptions | undefined
  prefix?: string | undefined
  suffix?: string | undefined
}

export function getRenderResult(options: RenderOptions): RenderResult {
  const { value, locale, formatOptions, prefix, suffix } = options
  const formatter = getNumberFormat(locale, formatOptions)
  const rawParts = formatter.formatToParts(value)

  const segments: Segment[] = []
  if (prefix) segments.push({ kind: "symbol", type: "literal", value: prefix, key: "prefix" })
  segments.push(...toSegments(rawParts, getDigitGlyphs(locale)))
  if (suffix) segments.push({ kind: "symbol", type: "literal", value: suffix, key: "suffix" })

  return {
    segments,
    signature: getSignature(segments),
    valueText: `${prefix ?? ""}${formatter.format(value)}${suffix ?? ""}`,
    places: segments.filter(isDigitSegment).map((segment) => segment.place),
  }
}

/* -----------------------------------------------------------------------------
 * Counter math
 * -----------------------------------------------------------------------------*/

export type SpinMode = "auto" | "shorter" | "increasing" | "decreasing" | "continuous"

export const mod10 = (value: number): number => ((value % 10) + 10) % 10

/** `undefined` means each digit takes its shortest path. */
export function getSpinDirection(
  spinMode: SpinMode | undefined,
  previousValue: number,
  nextValue: number,
): 1 | -1 | undefined {
  if (spinMode === "increasing") return 1
  if (spinMode === "decreasing") return -1
  if (spinMode !== "auto" || nextValue === previousValue) return undefined
  return nextValue > previousValue ? 1 : -1
}

export const getStripSize = (cycles: number): number => cycles * 10

/** The ends stay clear so the spring's overshoot still shows a digit. */
export function getStripBounds(cycles: number): [min: number, max: number] {
  const margin = Math.floor(cycles / 2)
  return [margin, getStripSize(cycles) - 1 - margin]
}

/** Shifts `target` by whole cycles into the strip bounds. */
export function boundToStrip(target: number, cycles: number): number {
  const [min, max] = getStripBounds(cycles)
  if (target > max) return target - Math.ceil((target - max) / 10) * 10
  if (target < min) return target + Math.ceil((min - target) / 10) * 10
  return target
}

function alignToDigit(counter: number, digit: number, direction: 1 | -1): number {
  return direction === 1 ? counter + mod10(digit - mod10(counter)) : counter - mod10(mod10(counter) - digit)
}

/** At the strip edge, takes the short way instead of a full backspin. */
export function nextCounter(prev: number, digit: number, trend: 1 | -1 | undefined, cycles: number): number {
  const up = alignToDigit(prev, digit, 1)
  const down = alignToDigit(prev, digit, -1)

  const preferred = trend === 1 ? up : trend === -1 ? down : up - prev <= prev - down ? up : down
  const opposite = preferred === up ? down : up

  const [min, max] = getStripBounds(cycles)
  if (preferred >= min && preferred <= max) return preferred
  if (opposite >= min && opposite <= max) return opposite
  return boundToStrip(preferred, cycles)
}

/** e.g. `getPlaceValue(1234.56, -1)` is `12345` */
export function getPlaceValue(value: number, place: number): number {
  const magnitude = Math.abs(value)
  const scaled = place >= 0 ? magnitude / 10 ** place : magnitude * 10 ** -place
  // `1234.5 * 10` is `12344.999999999998`
  return Math.floor(Number(scaled.toPrecision(12)))
}

/** Moves by the true delta, so the digit spins through every value. */
export function nextCounterContinuous(
  previousValue: number,
  nextValue: number,
  place: number,
  previousCounter: number,
  digit: number,
  cycles: number,
): number {
  const delta = getPlaceValue(nextValue, place) - getPlaceValue(previousValue, place)
  const direction = delta >= 0 ? 1 : -1
  return boundToStrip(alignToDigit(previousCounter + delta, digit, direction), cycles)
}

/** The same digit, in the middle cycle. */
export function normalizeCounter(counter: number, cycles: number): number {
  const digit = mod10(counter)
  const middleCycle = Math.floor(cycles / 2)
  return middleCycle * 10 + digit
}

/** Spare cycles absorb spins that stack up. */
export function getCycles(spinMode: SpinMode | undefined): number {
  return spinMode === "continuous" ? 5 : 3
}

/** Most significant digit first. */
export function getPlaceOrder(places: Iterable<number>): number[] {
  return Array.from(new Set(places)).sort((a, b) => b - a)
}

interface CounterUpdateOptions {
  previousCounters: Map<number, number>
  segments: Segment[]
  previousValue: number
  nextValue: number
  spinMode?: SpinMode | undefined
}

/** Existing counters are never rebased, which would backspin. */
export function computeCounters(options: CounterUpdateOptions): Map<number, number> {
  const { previousCounters, segments, previousValue, nextValue, spinMode } = options
  const cycles = getCycles(spinMode)
  const direction = getSpinDirection(spinMode, previousValue, nextValue)
  const next = new Map<number, number>()

  for (const segment of segments) {
    if (!isDigitSegment(segment)) continue

    const previousCounter = previousCounters.get(segment.place)
    if (previousCounter == null) {
      next.set(segment.place, normalizeCounter(segment.digit, cycles))
      continue
    }

    next.set(
      segment.place,
      spinMode === "continuous"
        ? nextCounterContinuous(previousValue, nextValue, segment.place, previousCounter, segment.digit, cycles)
        : nextCounter(previousCounter, segment.digit, direction, cycles),
    )
  }

  return next
}
