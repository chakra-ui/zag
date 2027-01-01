import { DateFormatter } from "@internationalized/date"

interface MonthWords {
  months: Map<string, number>
  /** Words that come with a date but say nothing new, like weekdays and "de" */
  fillers: Set<string>
}

const letter = /\p{L}/u
const wordBreaks = /[\s.,/-]+/g
const englishMonths = "january february march april may june july august september october november december".split(" ")

const monthWords = new Map<string, MonthWords>()

export const hasLetter = (text: string) => letter.test(text)

/** Lowercase words with single spaces between them */
const toWords = (text: string, locale: string) => text.toLocaleLowerCase(locale).replace(wordBreaks, " ").trim()

function getMonthWords(locale: string): MonthWords {
  const cached = monthWords.get(locale)
  if (cached) return cached

  const months = new Map<string, number>()
  const fillers = new Set<string>()

  for (const width of ["long", "short"] as const) {
    const formatter = new DateFormatter(locale, {
      weekday: width,
      day: "numeric",
      month: width,
      year: "numeric",
      calendar: "gregory",
      timeZone: "UTC",
    })
    // The months of 2024 start on all seven weekdays
    for (let month = 1; month <= 12; month++) {
      for (const { type, value } of formatter.formatToParts(new Date(Date.UTC(2024, month - 1)))) {
        if (!hasLetter(value)) continue
        const words = toWords(value, locale)
        if (type === "month") months.set(words, month)
        else words.split(" ").forEach((word) => hasLetter(word) && fillers.add(word))
      }
    }
  }

  const words = { months, fillers }
  monthWords.set(locale, words)
  return words
}

/** The month a text names, in the locale's language or English, and the text's other words */
export function findMonth(text: string, locale: string) {
  const { months, fillers } = getMonthWords(locale)
  let words = ` ${toWords(text, locale)} `
  let month = 0

  for (const [name, value] of months) {
    if (!words.includes(` ${name} `)) continue
    words = words.replace(` ${name} `, " ")
    month = value
    break
  }

  const rest = words.split(" ").filter((word) => {
    if (!word || fillers.has(word)) return false
    if (month || word.length < 3) return true
    month = englishMonths.findIndex((name) => name.startsWith(word)) + 1
    return !month
  })

  return month ? { month, rest } : undefined
}
