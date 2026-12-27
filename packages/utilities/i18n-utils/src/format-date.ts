import { i18nCache } from "./cache"

const getDateFormat = i18nCache(Intl.DateTimeFormat)

const TOKEN_SEPARATOR = "[\\s.\\-/\\\\,$!?:;<>]"

// no lookbehind, since Safari before 16.4 can't parse it
// a run of one pattern letter, optionally ordinal ("Do"), between separators
const DATE_TOKEN = new RegExp(`(^|${TOKEN_SEPARATOR})(([GyYQMEadDwsmhHzT])\\3*o?)(?=$|${TOKEN_SEPARATOR})`, "g")

function ordinal(n: number) {
  let suffix = "th"
  if (n % 10 === 1 && n % 100 !== 11) suffix = "st"
  else if (n % 10 === 2 && n % 100 !== 12) suffix = "nd"
  else if (n % 10 === 3 && n % 100 !== 13) suffix = "rd"
  return `${n}${suffix}`
}

const pad = (n: number, length: number) => String(n).padStart(length, "0")

interface DateFields {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  second: number
}

/** What the clock and calendar show in `timeZone`, or on this machine without one */
function getFields(date: Date, timeZone?: string): DateFields {
  if (!timeZone) {
    return {
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate(),
      hour: date.getHours(),
      minute: date.getMinutes(),
      second: date.getSeconds(),
    }
  }

  const parts: Intl.DateTimeFormatPart[] = getDateFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  }).formatToParts(date)
  const read = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((part) => part.type === type)?.value)
  return {
    year: read("year"),
    month: read("month"),
    day: read("day"),
    hour: read("hour"),
    minute: read("minute"),
    second: read("second"),
  }
}

function formatToken(date: Date, token: string, locale: string, timeZone?: string): string | number | undefined {
  const { year, month, day, hour, minute, second } = getFields(date, timeZone)

  const part = (type: Intl.DateTimeFormatPartTypes, options: Intl.DateTimeFormatOptions) =>
    getDateFormat(locale, { ...options, timeZone })
      .formatToParts(date)
      .find((p: Intl.DateTimeFormatPart) => p.type === type)?.value ?? ""

  const quarter = Math.ceil(month / 3)
  const week = Math.ceil(day / 7)
  const hour12 = hour % 12 || 12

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
      return year
    case "yo":
    case "Yo":
      return ordinal(year)
    case "yy":
    case "YY":
      return pad(year % 100, 2)
    case "yyy":
    case "YYY":
      return pad(year, 3)
    case "yyyy":
    case "YYYY":
      return pad(year, 4)

    // quarter
    case "Q":
    case "QQQQQ":
      return quarter
    case "Qo":
      return ordinal(quarter)
    case "QQ":
      return pad(quarter, 2)
    case "QQQ":
      return `Q${quarter}`
    case "QQQQ":
      return `${ordinal(quarter)} quarter`

    // month
    case "M":
      return month
    case "Mo":
      return ordinal(month)
    case "MM":
      return pad(month, 2)
    case "MMM":
      return part("month", { month: "short" })
    case "MMMM":
      return part("month", { month: "long" })
    case "MMMMM":
      return part("month", { month: "narrow" })

    // week of month
    case "w":
      return week
    case "wo":
      return ordinal(week)
    case "ww":
      return pad(week, 2)

    // day
    case "d":
    case "D":
      return day
    case "do":
    case "Do":
      return ordinal(day)
    case "dd":
    case "DD":
      return pad(day, 2)
    case "DDD":
      return pad(day, 3)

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
      return hour12
    case "ho":
      return ordinal(hour12)
    case "hh":
      return pad(hour12, 2)
    case "H":
      return hour
    case "Ho":
      return ordinal(hour)
    case "HH":
      return pad(hour, 2)

    // minute
    case "m":
      return minute
    case "mo":
      return ordinal(minute)
    case "mm":
      return pad(minute, 2)

    // second
    case "s":
      return second
    case "so":
      return ordinal(second)
    case "ss":
      return pad(second, 2)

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
  return format.replace(DATE_TOKEN, (_, before: string, token: string) => {
    return before + (formatToken(date, token, locale, timeZone) ?? token)
  })
}
