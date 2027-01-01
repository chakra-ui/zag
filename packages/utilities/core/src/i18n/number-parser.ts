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
  punctuation: Punctuation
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
  // Set when the display omits grouping, so pasted groups must sit where the locale puts them
  grouping: Intl.NumberFormat[] | undefined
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

interface Punctuation {
  decimal: string | undefined
  group: string | undefined
}

// The separators the locale writes in a plain number, which can differ from its currency format
function getPlainPunctuation(options: Intl.ResolvedNumberFormatOptions): Punctuation {
  const { locale, numberingSystem } = options
  const parts = new Intl.NumberFormat(locale, { numberingSystem, useGrouping: true }).formatToParts(1000000.125)
  return { decimal: findPart(parts, "decimal"), group: findPart(parts, "group") }
}

function createProfile(options: Intl.ResolvedNumberFormatOptions, punctuation?: Punctuation): Profile {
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
  const decimal = punctuation ? punctuation.decimal : findPart(positive, "decimal")
  const group = punctuation ? punctuation.group : findPart(positive, "group")
  const accounting = negative.some(({ type, value }) => type === "literal" && value.includes("("))
  const trailingMinus = hasTrailingSign(negative, "minusSign") ? "-" : ""
  const trailingPlus = hasTrailingSign(positive, "plusSign") ? "+" : ""

  const scientific = notation === "scientific" || notation === "engineering"
  const exponentParts = scientific ? new Intl.NumberFormat(locale, probeOptions).formatToParts(0.00000125) : []
  const exponent = findPart(exponentParts, "exponentSeparator")
  const asciiExponent = exponent && Array.from(exponent, (char) => digits.get(char) ?? char).join("")
  const exponentMinus = findPart(exponentParts, "exponentMinusSign")
  const { words, replacements } = collectAffixes(options, probeOptions, [negative, positive, exponentParts])

  // A point that doesn't group can only be a decimal. A comma follows the locale's rules.
  replacements.set(".", ".")
  replacements.set(",", "\0")
  if (decimal) replacements.set(decimal, ".")
  if (group && !SPACE.test(group)) replacements.set(group, ",")

  if (group === "'" || group === "’") {
    for (const char of ["'", "’"]) replacements.set(char, ",")
  }

  if (numberingSystem === "arab" && decimal === "٫") {
    replacements.set(",", ".")
    replacements.set("،", ".")
    replacements.set(".", ",")
  }

  if (numberingSystem === "latn") {
    replacements.set("٫", ".")
    replacements.set("٬", ",")
  }

  if (numberingSystem === "fullwide") {
    if (decimal) replacements.set("．", ".")
    if (group) replacements.set("，", ",")
  }

  // Accounting formats show negatives in parentheses, so a pasted minus comes from a plain number
  const plainMinus = findPart(new Intl.NumberFormat(locale, { numberingSystem }).formatToParts(-1), "minusSign")
  if (plainMinus && plainMinus !== "-") replacements.set(plainMinus, "-")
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
    punctuation: { decimal, group },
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
    grouping: useGrouping ? undefined : createGroupingFormats(options),
  }
}

// Each style and numbering system can group differently. A paste may also be a plain number.
function createGroupingFormats(options: Intl.ResolvedNumberFormatOptions) {
  const { locale, numberingSystem, style, currency, currencyDisplay, currencySign, unit, unitDisplay } = options
  const plain = new Intl.NumberFormat(locale, { useGrouping: "always", numberingSystem, maximumFractionDigits: 0 })
  if (style === "decimal") return [plain]
  const styled = new Intl.NumberFormat(locale, {
    style,
    currency,
    currencyDisplay,
    currencySign,
    unit,
    unitDisplay,
    useGrouping: "always",
    numberingSystem,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })
  return [styled, plain]
}

function tokenize(text: string, profile: Profile): NumberToken | undefined {
  const word = profile.words.get(text.trim())
  let spaceBetweenDigits = false
  let value =
    word ??
    text.replace(profile.tokens, (token: string, index: number) => {
      // A grouping space between digits carries a different meaning from padding around an affix.
      const betweenDigits =
        TRAILING_DIGIT.test(text.slice(Math.max(0, index - 2), index)) &&
        DIGIT.test(String.fromCodePoint(text.codePointAt(index + token.length) ?? 0))

      if (betweenDigits && token === profile.spaceGroup) return ","
      if (betweenDigits && SPACE.test(token)) spaceBetweenDigits = true

      return profile.replacements.get(token) ?? ""
    })

  // Spaces and another group mark in one number belong to different punctuation, so don't drop the spaces
  if (spaceBetweenDigits && value.includes(",")) return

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
  const checkGroups = profile.grouping != null && whole.includes(",")
  if (checkGroups && !canCompleteGroups(whole, integer, profile.grouping!)) return
  const grouped = !checkGroups || isGroupedLike(whole, integer, profile.grouping!)
  const hasDigits = integer.length > 0 || (fraction?.length ?? 0) > 1
  if (power != null && !hasDigits) return

  return {
    sign: parenthesized ? "-" : sign,
    integer,
    fraction,
    power,
    complete: !open && hasDigits && grouped && power !== "" && power !== "-" && power !== "+",
  }
}

function isGroupedLike(whole: string, integer: string, grouping: Intl.NumberFormat[]) {
  const actual = whole
    .split(",")
    .map((group) => group.length)
    .join()

  return grouping.some((format) => {
    // ECMA-402 formats decimal strings without losing digits to a binary conversion
    const value = format.resolvedOptions().style === "percent" ? `${integer}e-2` : integer
    const expected = format
      .formatToParts(value as unknown as number)
      .filter((part) => part.type === "integer")
      .map((part) => [...part.value].length)
      .join()
    return expected === actual
  })
}

// An edit can still be typing its last group
function canCompleteGroups(whole: string, integer: string, grouping: Intl.NumberFormat[]) {
  for (let pad = ""; pad.length <= 3; pad += "0") {
    if (isGroupedLike(whole + pad, integer + pad, grouping)) return true
  }
  return false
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
  const plainProfiles = new Map<Profile, Profile | null>()
  let roundPercent: Intl.NumberFormat | undefined
  const alternates = new Map<string, Profile>()

  function readNumber(text: string) {
    primary ??= createProfile(new Intl.NumberFormat(locale, options).resolvedOptions())

    const result = readWith(text, primary)
    if (result) return result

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

    return readWith(alternateText, profile)
  }

  function readWith(text: string, profile: Profile) {
    const token = tokenize(text, profile)
    if (token) return { token, profile }

    // A plain number pasted into a currency, percent, or unit field keeps the plain separators
    let plain = plainProfiles.get(profile)
    if (plain === undefined) {
      const punctuation = getPlainPunctuation(profile.options)
      const differs =
        punctuation.decimal !== profile.punctuation.decimal || punctuation.group !== profile.punctuation.group
      plain = differs ? createProfile(profile.options, punctuation) : null
      plainProfiles.set(profile, plain)
    }

    const plainToken = plain && tokenize(text, plain)
    if (plain && plainToken) return { token: plainToken, profile: plain }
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
