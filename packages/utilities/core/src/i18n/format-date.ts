import { cached } from "./cache"

const getDateFormat = /*#__PURE__*/ cached<Intl.DateTimeFormatOptions, typeof Intl.DateTimeFormat>(Intl.DateTimeFormat)
const getNumberFormat = /*#__PURE__*/ cached<Intl.NumberFormatOptions, typeof Intl.NumberFormat>(Intl.NumberFormat)

const TOKEN_SEPARATOR = "[\\s.\\-/\\\\,$!?:;<>]"

// a run of one pattern letter, optionally ordinal ("Do"), between separators
const DATE_TOKEN = /*#__PURE__*/ new RegExp(
  `(?<=^|${TOKEN_SEPARATOR})([GyYQMEadDwsmhHzT])\\1*o?(?=$|${TOKEN_SEPARATOR})`,
  "g",
)

function ordinal(n: number, text: string) {
  let suffix = "th"
  if (n % 10 === 1 && n % 100 !== 11) suffix = "st"
  else if (n % 10 === 2 && n % 100 !== 12) suffix = "nd"
  else if (n % 10 === 3 && n % 100 !== 13) suffix = "rd"
  return `${text}${suffix}`
}

function formatToken(date: Date, token: string, locale: string, timeZone?: string): string | number | undefined {
  const part = (type: string, options: Intl.DateTimeFormatOptions, partLocale = locale) =>
    getDateFormat(partLocale, { ...options, timeZone })
      .formatToParts(date)
      .find((p: Intl.DateTimeFormatPart) => p.type === type)?.value ?? ""

  // some locales only have names for months, so read numbers in English and keep the locale's calendar
  const field = (type: string, options: Intl.DateTimeFormatOptions, calendar?: string) => {
    const ca = calendar ?? getDateFormat(locale).resolvedOptions().calendar
    return part(type, options, `en-u-ca-${ca}-nu-latn`)
  }

  const digits = (n: number, length = 1) =>
    getNumberFormat(locale, { minimumIntegerDigits: length, useGrouping: false }).format(n)

  // calendars that name their years, like Chinese, have a related year instead
  const getYear = () => Number(field("year", { year: "numeric" }) || field("relatedYear", { year: "numeric" }))
  const getMonth = () => field("month", { month: "numeric" })
  // a repeated month has a suffix, like "6bis"
  const formatMonth = (length?: number) => getMonth().replace(/\d+/, (n) => digits(Number(n), length))
  const getDay = () => Number(field("day", { day: "numeric" }))
  const getHour = () => Number(field("hour", { hour: "numeric", hourCycle: "h23" }))
  const getHour12 = () => getHour() % 12 || 12
  const getMinute = () => Number(field("minute", { minute: "numeric" }))
  const getSecond = () => Number(field("second", { second: "numeric" }))

  // quarters and weeks stay Gregorian, since some calendars have 13 months
  const getQuarter = () => Math.ceil(Number(field("month", { month: "numeric" }, "gregory")) / 3)
  const getWeek = () => Math.ceil(Number(field("day", { day: "numeric" }, "gregory")) / 7)

  switch (token) {
    // era
    case "G":
    case "GG":
    case "GGG":
      return part("era", { era: "short" })
    case "GGGG":
      return part("era", { era: "long" })
    case "GGGGG":
      return part("era", { era: "narrow" })

    // year
    case "y":
    case "Y":
      return digits(getYear())
    case "yo":
    case "Yo":
      return ordinal(getYear(), digits(getYear()))
    case "yy":
    case "YY":
      return digits(getYear() % 100, 2)
    case "yyy":
    case "YYY":
      return digits(getYear(), 3)
    case "yyyy":
    case "YYYY":
      return digits(getYear(), 4)

    // quarter
    case "Q":
    case "QQQQQ":
      return digits(getQuarter())
    case "Qo":
      return ordinal(getQuarter(), digits(getQuarter()))
    case "QQ":
      return digits(getQuarter(), 2)
    case "QQQ":
      return `Q${digits(getQuarter())}`
    case "QQQQ":
      return `${ordinal(getQuarter(), digits(getQuarter()))} quarter`

    // month
    case "M":
      return formatMonth()
    case "Mo":
      return ordinal(parseInt(getMonth()), formatMonth())
    case "MM":
      return formatMonth(2)
    case "MMM":
      return part("month", { month: "short" })
    case "MMMM":
      return part("month", { month: "long" })
    case "MMMMM":
      return part("month", { month: "narrow" })

    // week of month
    case "w":
      return digits(getWeek())
    case "wo":
      return ordinal(getWeek(), digits(getWeek()))
    case "ww":
      return digits(getWeek(), 2)

    // day
    case "d":
    case "D":
      return digits(getDay())
    case "do":
    case "Do":
      return ordinal(getDay(), digits(getDay()))
    case "dd":
    case "DD":
      return digits(getDay(), 2)
    case "DDD":
      return digits(getDay(), 3)

    // weekday
    case "E":
    case "EE":
    case "EEE":
      return part("weekday", { weekday: "short" })
    case "EEEE":
      return part("weekday", { weekday: "long" })
    case "EEEEE":
      return part("weekday", { weekday: "narrow" })
    case "EEEEEE":
      return part("weekday", { weekday: "short" }).slice(0, 2)

    // hour
    case "h":
      return digits(getHour12())
    case "ho":
      return ordinal(getHour12(), digits(getHour12()))
    case "hh":
      return digits(getHour12(), 2)
    case "H":
      return digits(getHour())
    case "Ho":
      return ordinal(getHour(), digits(getHour()))
    case "HH":
      return digits(getHour(), 2)

    // minute
    case "m":
      return digits(getMinute())
    case "mo":
      return ordinal(getMinute(), digits(getMinute()))
    case "mm":
      return digits(getMinute(), 2)

    // second
    case "s":
      return digits(getSecond())
    case "so":
      return ordinal(getSecond(), digits(getSecond()))
    case "ss":
      return digits(getSecond(), 2)

    // timestamp
    case "T":
      return date.getTime()

    // day period
    case "a":
    case "aa":
    case "aaa":
      return part("dayPeriod", { hour: "numeric", hourCycle: "h12" }).toLocaleUpperCase(locale)
    case "aaaa":
      return part("dayPeriod", { hour: "numeric", hourCycle: "h12" }).toLocaleLowerCase(locale)
    case "aaaaa":
      return part("dayPeriod", { hour: "numeric", hourCycle: "h12" }).charAt(0)

    // time zone
    case "z":
    case "zz":
    case "zzz":
      return part("timeZoneName", { timeZoneName: "shortOffset" })
    case "zzzz":
      return part("timeZoneName", { timeZoneName: "longOffset" })
  }
}

/**
 * Formats a date with a pattern of field symbols, like `"yyyy-MM-dd"`. Unknown symbols are kept as written.
 * @see https://www.unicode.org/reports/tr35/tr35-dates.html#Date_Field_Symbol_Table
 */
export function formatDate(date: Date, format: string, locale: string, timeZone?: string): string {
  return format.replace(DATE_TOKEN, (token) => String(formatToken(date, token, locale, timeZone) ?? token))
}
