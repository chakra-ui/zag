const NUMBERING_SYSTEMS = ["latn", "arab", "arabext", "hanidec", "deva", "beng", "fullwide"]
const PLURAL_SAMPLES = [0, 4, 2, 1, 11, 20, 3, 7, 100, 21, 0.1, 1.1]

const DIGIT = /[\p{Nd}〇零一二三四五六七八九]/u
const TRAILING_DIGIT = /[\p{Nd}〇零一二三四五六七八九]$/u
const SPACE = /\p{White_Space}/u
const LITERAL_PADDING = /[()\p{White_Space}\p{Cf}]/gu
const REGEXP_SPECIAL = /[.*+?^${}()|[\]\\]/g
const NUMBER = /^([+-]?)([0-9,]*)(\.[0-9]*)?(?:[eE]([+-]?[0-9]*))?$/
const COMPACT = /~([0-9]+)(?:\/([0-9.]+))?~/
const EXPONENT_MARK = /[eE]$/

const digitMaps = new Map<string, Map<string, string>>([
  ["latn", new Map(Array.from("0123456789", (digit) => [digit, digit]))],
])

export interface NumberParser {
  parse(value: string): number
  isValidPartialNumber(value: string, min?: number, max?: number): boolean
}

interface Profile {
  options: Intl.ResolvedNumberFormatOptions
  accounting: boolean
  digits: Map<string, string>
  words: Map<string, string>
  replacements: Map<string, string>
  tokens: RegExp
  scientific: boolean
  exponent: string | undefined
  asciiExponent: string | undefined
  exponentMinus: string | undefined
  trailingSigns: string
  spaceGroup: string | undefined
  allowPlus: boolean
}

interface NumberToken {
  sign: string
  integer: string
  fraction: string | undefined
  power: string | undefined
  complete: boolean
}

function getDigits(numberingSystem: string) {
  let digits = digitMaps.get(numberingSystem)

  if (!digits) {
    const fmt = new Intl.NumberFormat("en", { numberingSystem, useGrouping: false })
    const numerals = [...fmt.format(9876543210)].reverse()
    digits = new Map(numerals.map((digit, index) => [digit, String(index)]))
    if (numberingSystem === "hanidec") digits.set("零", "0")
    digitMaps.set(numberingSystem, digits)
  }

  return digits
}

function findPart(parts: Intl.NumberFormatPart[], type: Intl.NumberFormatPartTypes) {
  return parts.find((part) => part.type === type)?.value
}

function hasTrailingSign(parts: Intl.NumberFormatPart[], type: "minusSign" | "plusSign") {
  const sign = parts.findIndex((part) => part.type === type)
  const integer = parts.findIndex((part) => part.type === "integer")
  return integer >= 0 && sign > integer
}

function createTokenPattern(replacements: Map<string, string>) {
  const tokens = [...replacements.keys()]
    .sort((a, b) => b.length - a.length)
    .map((token) => token.replace(REGEXP_SPECIAL, "\\$&"))

  tokens.push("\\p{White_Space}", "\\p{Cf}")
  return new RegExp(tokens.join("|"), "gu")
}

interface CompactLabel {
  power: number
  impliedDigits?: string | undefined
}

function getCompactLabels(locale: string, options: Intl.NumberFormatOptions) {
  const labels = new Map<string, CompactLabel>()
  const formatter = new Intl.NumberFormat(locale, options)
  const adjust = options.style === "percent" ? 2 : 0

  // Sample singular and plural labels. Some locales use powers of 10,000.
  for (let power = 3; power <= 15; power++) {
    for (const factor of [1, 1.2, 2, 3, 5]) {
      const parts = formatter.formatToParts(factor * 10 ** (power - adjust))
      const label = findPart(parts, "compact")
      if (!label) continue

      const integer = parts
        .filter((part) => part.type === "integer")
        .map((part) => part.value)
        .join("")
      if (integer) {
        const magnitude = power - ([...integer].length - 1)
        labels.set(label, { power: magnitude, impliedDigits: labels.get(label)?.impliedDigits })
      } else {
        // Formats such as French "mille" can omit the coefficient.
        labels.set(label, { power, impliedDigits: String(factor) })
      }
    }
  }

  return labels
}

function collectAffixes(
  options: Intl.ResolvedNumberFormatOptions,
  probeOptions: Intl.NumberFormatOptions,
  samples: Intl.NumberFormatPart[][],
) {
  const { locale, style, currencyDisplay } = options
  const words = new Map<string, string>()
  const replacements = new Map<string, string>()

  if (style === "unit" || (style === "currency" && currencyDisplay === "name")) {
    // Normal sign display lets us recognize units that Intl writes as a word alone.
    const probe = new Intl.NumberFormat(locale, { ...probeOptions, notation: "standard", signDisplay: "auto" })

    for (const value of PLURAL_SAMPLES) {
      const parts = probe.formatToParts(value)
      const unit = findPart(parts, "unit")
      if (unit && !findPart(parts, "integer") && !findPart(parts, "fraction")) words.set(unit, String(value))
      samples.push(parts)
    }
  }

  for (const parts of samples) {
    for (const { type, value } of parts) {
      if (type === "currency" || type === "unit" || type === "percentSign") replacements.set(value, "")

      if (type === "literal") {
        // Accounting parentheses and grouping spaces have their own rules.
        const literal = value.replace(LITERAL_PADDING, "")
        if (literal) replacements.set(literal, "")
      }
    }
  }

  return { words, replacements }
}

function createProfile(options: Intl.ResolvedNumberFormatOptions): Profile {
  const { locale, numberingSystem, notation, style, unit, useGrouping } = options
  const digits = getDigits(numberingSystem)
  const probeOptions: Intl.NumberFormatOptions = {
    ...options,
    minimumIntegerDigits: 1,
    minimumSignificantDigits: 1,
    maximumSignificantDigits: 21,
    roundingIncrement: 1,
    roundingPriority: "auto",
    roundingMode: "halfExpand",
    useGrouping: true,
    signDisplay: "always",
  }

  const probe = new Intl.NumberFormat(locale, { ...probeOptions, notation: "standard" })
  const sample = 1000000.125
  const negative = probe.formatToParts(-sample)
  const positive = probe.formatToParts(sample)
  const minus = findPart(negative, "minusSign")
  const plus = findPart(positive, "plusSign")
  const decimal = findPart(positive, "decimal")
  const group = findPart(positive, "group")
  const accounting = negative.some(({ type, value }) => type === "literal" && value.includes("("))
  const trailingMinus = hasTrailingSign(negative, "minusSign") ? "-" : ""
  const trailingPlus = hasTrailingSign(positive, "plusSign") ? "+" : ""

  const scientific = notation === "scientific" || notation === "engineering"
  const exponentParts = scientific ? new Intl.NumberFormat(locale, probeOptions).formatToParts(0.00000125) : []
  const exponent = findPart(exponentParts, "exponentSeparator")
  const asciiExponent = exponent && Array.from(exponent, (char) => digits.get(char) ?? char).join("")
  const exponentMinus = findPart(exponentParts, "exponentMinusSign")
  const { words, replacements } = collectAffixes(options, probeOptions, [negative, positive, exponentParts])

  // ASCII punctuation must also pass through the locale's separator rules.
  replacements.set(".", "\0")
  replacements.set(",", "\0")
  if (decimal) replacements.set(decimal, ".")
  if (group && !SPACE.test(group)) replacements.set(group, useGrouping ? "," : "\0")

  if (group === "'" || group === "’") {
    for (const char of ["'", "’"]) replacements.set(char, useGrouping ? "," : "\0")
  }

  if (numberingSystem === "arab" && decimal === "٫") {
    replacements.set(",", ".")
    replacements.set("،", ".")
    replacements.set(".", useGrouping ? "," : "\0")
  }

  if (numberingSystem === "latn") {
    replacements.set("٫", ".")
    replacements.set("٬", useGrouping ? "," : "\0")
  }

  if (numberingSystem === "fullwide") {
    if (decimal) replacements.set("．", ".")
    if (group) replacements.set("，", useGrouping ? "," : "\0")
  }

  if (minus && minus !== "-") replacements.set(minus, "-")
  if (plus && plus !== "+") replacements.set(plus, "+")
  if (exponent) replacements.set(exponent, "e")
  if (exponentMinus) replacements.set(exponentMinus, "-")

  if (style === "percent" || (style === "unit" && unit === "percent")) {
    for (const sign of ["%", "٪", "％", "﹪"]) replacements.set(sign, "")
  }

  for (const [digit, ascii] of digits) {
    if (digit !== ascii) replacements.set(digit, ascii)
  }

  if (numberingSystem !== "latn") {
    for (const digit of "0123456789") {
      if (!digits.has(digit)) replacements.set(digit, "\0")
    }
  }

  if (notation === "compact") {
    replacements.set("~", "\0")

    for (const [label, { power, impliedDigits }] of getCompactLabels(locale, probeOptions)) {
      const coefficient = impliedDigits == null ? "" : `/${impliedDigits}`
      replacements.set(label, `~${power}${coefficient}~`)
    }
  }

  return {
    options,
    accounting,
    digits,
    words,
    replacements,
    tokens: createTokenPattern(replacements),
    scientific,
    exponent,
    asciiExponent,
    exponentMinus,
    trailingSigns: trailingMinus + trailingPlus,
    spaceGroup: group && SPACE.test(group) ? group : undefined,
    allowPlus: options.signDisplay === "always" || options.signDisplay === "exceptZero",
  }
}

function tokenize(text: string, profile: Profile): NumberToken | undefined {
  const word = profile.words.get(text.trim())
  let value =
    word ??
    text.replace(profile.tokens, (token: string, index: number) => {
      // A grouping space between digits carries a different meaning from padding around an affix.
      if (
        token === profile.spaceGroup &&
        TRAILING_DIGIT.test(text.slice(Math.max(0, index - 2), index)) &&
        DIGIT.test(String.fromCodePoint(text.codePointAt(index + token.length) ?? 0))
      ) {
        return profile.options.useGrouping ? "," : "\0"
      }

      return profile.replacements.get(token) ?? ""
    })

  const trailingSign = value.at(-1)
  if (trailingSign && profile.trailingSigns.includes(trailingSign)) {
    const body = value.slice(0, -1)
    if (!EXPONENT_MARK.test(body)) value = trailingSign + body
  }

  const parenthesized = profile.accounting && value.startsWith("(")
  const open = parenthesized && !value.endsWith(")")

  if (parenthesized) {
    value = value.slice(1, open ? undefined : -1)
    if (value.startsWith("-") || value.startsWith("+")) return
  }

  let compactPower: string | undefined

  if (profile.options.notation === "compact" && value.includes("~")) {
    const compact = COMPACT.exec(value)
    if (!compact) return

    const before = value.slice(0, compact.index)
    const after = value.slice(compact.index + compact[0].length)
    const hasDigitsBefore = before !== "" && before !== "+" && before !== "-"
    if (hasDigitsBefore && after) return

    const [, power, impliedDigits] = compact
    compactPower = power
    value = before + (after || (hasDigitsBefore ? "" : (impliedDigits ?? "")))
  }

  const match = NUMBER.exec(value)
  if (!match) return

  const [, sign, whole, fraction, exponent] = match
  if (exponent != null && compactPower != null) return

  const power = exponent ?? compactPower
  const integer = whole.replaceAll(",", "")
  const hasDigits = integer.length > 0 || (fraction?.length ?? 0) > 1
  if (power != null && !hasDigits) return

  return {
    sign: parenthesized ? "-" : sign,
    integer,
    fraction,
    power,
    complete: !open && hasDigits && power !== "" && power !== "-" && power !== "+",
  }
}

function selectNumberingSystem(text: string, profile: Profile) {
  let system: string | undefined

  for (const char of text) {
    if (!DIGIT.test(char) || profile.digits.has(char)) continue
    const alternate = NUMBERING_SYSTEMS.find((candidate) => getDigits(candidate).has(char))
    if (!alternate || (system && alternate !== system)) return
    system = alternate
  }

  return system
}

export function createNumberParser(locale: string, options: Intl.NumberFormatOptions = {}): NumberParser {
  let primary: Profile | undefined
  let roundPercent: Intl.NumberFormat | undefined
  const alternates = new Map<string, Profile>()

  function readNumber(text: string) {
    primary ??= createProfile(new Intl.NumberFormat(locale, options).resolvedOptions())

    const token = tokenize(text, primary)
    if (token) return { token, profile: primary }

    const system = selectNumberingSystem(text, primary)
    if (!system) return

    let profile = alternates.get(system)

    if (!profile) {
      const alternate = new Intl.NumberFormat(primary.options.locale, { ...options, numberingSystem: system })
      profile = createProfile(alternate.resolvedOptions())
      alternates.set(system, profile)
    }

    const { exponent, asciiExponent, exponentMinus } = primary
    let alternateText = exponent ? text.replaceAll(exponent, "e") : text
    if (asciiExponent && asciiExponent !== exponent) alternateText = alternateText.replaceAll(asciiExponent, "e")
    if (exponentMinus && exponentMinus !== "-") alternateText = alternateText.replaceAll(exponentMinus, "-")

    const alternateToken = tokenize(alternateText, profile)
    if (alternateToken) return { token: alternateToken, profile }
  }

  let lastText: string | undefined
  let lastResult: ReturnType<typeof readNumber>

  function read(text: string) {
    // Beforeinput validates the same text that input then parses.
    if (text !== lastText) {
      lastResult = readNumber(text)
      lastText = text
    }
    return lastResult
  }

  return {
    parse(value: string) {
      const result = read(value)
      if (!result?.token.complete) return Number.NaN

      const { token, profile } = result
      const { style, notation, maximumFractionDigits, maximumSignificantDigits, roundingIncrement } = profile.options
      const power = Number(token.power ?? 0)
      let mantissa = `${token.sign}${token.integer || "0"}${token.fraction ?? ""}`

      if (
        style === "percent" &&
        notation === "standard" &&
        token.power == null &&
        ((token.fraction?.length ?? 1) - 1 > (maximumFractionDigits ?? 0) ||
          maximumSignificantDigits != null ||
          (roundingIncrement ?? 1) > 1)
      ) {
        roundPercent ??= new Intl.NumberFormat("en-US", {
          ...profile.options,
          style: "decimal",
          numberingSystem: "latn",
          useGrouping: false,
          signDisplay: "auto",
        })
        // ECMA-402 accepts decimal strings and can round them without an intermediate binary conversion.
        mantissa = roundPercent.format(mantissa as unknown as number)
      }

      const n =
        style === "percent"
          ? Number(`${mantissa}e${power - 2}`)
          : token.power == null
            ? Number(mantissa)
            : Number(`${mantissa}e${power}`)
      return Number.isFinite(n) ? n : Number.NaN
    },
    isValidPartialNumber(value: string, min = -Infinity, max = Infinity) {
      const result = read(value)
      if (!result) return false

      const { token, profile } = result
      if (token.sign === "-" && min >= 0) return false
      if (token.sign === "+" && (!profile.allowPlus || max <= 0)) return false
      if (
        token.fraction &&
        profile.options.maximumFractionDigits === 0 &&
        profile.options.roundingPriority !== "morePrecision"
      ) {
        return false
      }
      return token.power == null || profile.scientific || profile.options.notation === "compact"
    },
  }
}
