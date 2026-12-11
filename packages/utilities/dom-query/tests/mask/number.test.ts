import { describe, expect, test } from "vitest"
import { createNumberMask, formatMask } from "../../src/mask"
import { finishMask } from "../../src/mask/edit"
import { backspace, conform, del, edit, paste, show, type } from "./helpers"

/*
 * Expected strings are real Intl output (ICU 77), written with escapes: \u00A0 no-break space, \u202F narrow
 * no-break space, \u200F RLM, \u061C ALM, \u2212 minus, \u066B / \u066C Arabic decimal / group.
 */

const plain = createNumberMask({ locale: "en-US", allowNegative: true })
const positiveOnly = createNumberMask({ locale: "en-US", allowNegative: false })
const usd = createNumberMask({
  locale: "en-US",
  formatOptions: { style: "currency", currency: "USD" },
  allowNegative: true,
})
const eur = createNumberMask({
  locale: "de-DE",
  formatOptions: { style: "currency", currency: "EUR" },
  allowNegative: true,
})
const deNum = createNumberMask({ locale: "de-DE", allowNegative: true })
const frEur = createNumberMask({ locale: "fr-FR", formatOptions: { style: "currency", currency: "EUR" } })
const frNum = createNumberMask({ locale: "fr-FR" })
const jpy = createNumberMask({
  locale: "ja-JP",
  formatOptions: { style: "currency", currency: "JPY" },
  allowNegative: true,
})
const inr = createNumberMask({ locale: "en-IN", formatOptions: { style: "currency", currency: "INR" } })
const arNum = createNumberMask({ locale: "ar-EG", allowNegative: true })
const egp = createNumberMask({ locale: "ar-EG", formatOptions: { style: "currency", currency: "EGP" } })
const chf = createNumberMask({
  locale: "de-CH",
  formatOptions: { style: "currency", currency: "CHF" },
  allowNegative: true,
})
const chNum = createNumberMask({ locale: "de-CH" })
const esNum = createNumberMask({ locale: "es-ES" })
const fiNum = createNumberMask({ locale: "fi-FI", allowNegative: true })
const ils = createNumberMask({ locale: "he-IL", formatOptions: { style: "currency", currency: "ILS" } })
const dkk = createNumberMask({ locale: "da-DK", formatOptions: { style: "currency", currency: "DKK" } })
const brl = createNumberMask({ locale: "pt-BR", formatOptions: { style: "currency", currency: "BRL" } })
const percent = createNumberMask({ locale: "en-US", formatOptions: { style: "unit", unit: "percent" } })

describe("number mask / grouping while typing", () => {
  test("adds a group separator at the fourth digit", () => {
    expect(type(plain, "1000")).toBe("1,000|")
  })

  test("writes the dollar sign before the first digit", () => {
    expect(type(usd, "1234")).toBe("$1,234|")
  })

  test("keeps the caret before the euro suffix in de-DE", () => {
    expect(type(eur, "1234")).toBe("1.234| €")
  })

  test("groups with narrow no-break spaces in fr-FR", () => {
    expect(type(frNum, "1234567")).toBe("1 234 567|")
  })

  test("groups by lakh in en-IN", () => {
    expect(type(inr, "1234567")).toBe("₹12,34,567|")
  })

  test("leaves four digits ungrouped in es-ES", () => {
    expect(type(esNum, "1234")).toBe("1234|")
  })

  test("groups five digits in es-ES", () => {
    expect(type(esNum, "12345")).toBe("12.345|")
  })

  test("groups with apostrophes in de-CH", () => {
    expect(type(chNum, "1234567")).toBe("1'234'567|")
  })

  test("writes Arabic-Indic digits for Latin digits typed in ar-EG", () => {
    expect(type(arNum, "1234")).toBe("١٬٢٣٤|")
  })

  test("accepts Arabic-Indic digits typed in ar-EG", () => {
    expect(type(arNum, "١٢٣٤")).toBe("١٬٢٣٤|")
  })

  test("reports Latin digits in the raw value for ar-EG", () => {
    expect(edit(arNum, "١٢|", "insertText", "٣").rawValue).toBe("123")
  })

  test("groups yen without decimals in ja-JP", () => {
    expect(type(jpy, "1234")).toBe("￥1,234|")
  })

  test("keeps bidi marks around the shekel suffix in he-IL", () => {
    expect(type(ils, "1234")).toBe("‏1,234| ‏₪")
  })

  test("refuses a letter", () => {
    const result = edit(plain, "1|", "insertText", "a")
    expect(show(result)).toBe("1|")
    expect(result.rejected).toBe("a")
  })
})

describe("number mask / inserting in the middle", () => {
  test("keeps the caret after the inserted digit when a separator moves", () => {
    expect(type(plain, "5", "1,2|34")).toBe("12,5|34")
  })

  test("inserts a digit at the start", () => {
    expect(type(plain, "5", "|1,234")).toBe("5|1,234")
  })

  test("inserts a digit right before a separator", () => {
    expect(type(plain, "0", "1|,234")).toBe("10|,234")
  })

  test("types into a number that just lost a digit", () => {
    expect(type(plain, "5", "10|0,000")).toBe("1,05|0,000")
  })

  test("keeps the caret when a lakh separator is added", () => {
    expect(type(inr, "8", "₹12,34,|567")).toBe("₹1,23,48|,567")
  })

  test("pastes a grouped number at the caret and puts the caret after it", () => {
    expect(paste(usd, "$12,345|,678", "11,1")).toBe("$12,345,111|,678")
  })
})

describe("number mask / deleting", () => {
  test("removes the last group separator", () => {
    expect(backspace(usd, "$2,342,343|")).toBe("$234,234|")
  })

  test("keeps the caret when the separator before it disappears", () => {
    expect(backspace(plain, "1,00|0")).toBe("10|0")
  })

  test("deletes the digit before a separator on backspace", () => {
    expect(backspace(plain, "1,000,|000")).toBe("100|,000")
  })

  test("deletes the first digit when backspacing over the separator after it", () => {
    expect(backspace(usd, "$1,|234")).toBe("$|234")
  })

  test("deletes the leading digit before a separator", () => {
    expect(backspace(plain, "1|,234,567")).toBe("|234,567")
  })

  test("deletes the digit after a separator on delete", () => {
    expect(del(usd, "$1|,234")).toBe("$1|34")
  })

  test("deletes forward across a separator in the middle", () => {
    expect(del(plain, "1,000|,000")).toBe("100,0|00")
  })

  test("does nothing on backspace right after the currency prefix", () => {
    expect(backspace(usd, "$|1,234")).toBe("$|1,234")
  })

  test("deletes the last digit before the euro suffix", () => {
    expect(backspace(eur, "1.234| €")).toBe("123| €")
  })

  test("deletes the last digit when the caret is after the euro suffix", () => {
    expect(backspace(eur, "1.234 €|")).toBe("123| €")
  })

  test("regroups de-DE digits after a backspace in the middle", () => {
    expect(backspace(deNum, "1.234.5|67,89")).toBe("123.4|67,89")
  })

  test("drops the es-ES separator when the number falls to four digits", () => {
    expect(backspace(esNum, "12.3|45")).toBe("12|45")
  })

  test("deletes a selected range", () => {
    expect(backspace(usd, "$1,[23]4")).toBe("$1|4")
  })

  test("clears everything when all text is selected", () => {
    expect(backspace(usd, "[$1,234.56]")).toBe("|")
  })
})

describe("number mask / decimals", () => {
  test("shows a trailing decimal mark while typing", () => {
    expect(type(usd, "12.")).toBe("$12.|")
  })

  test("keeps the trailing decimal mark in the raw value", () => {
    expect(edit(usd, "$12|", "insertText", ".").rawValue).toBe("12.")
  })

  test("does not pad the fraction to the currency's two digits while typing", () => {
    expect(type(usd, "12.5")).toBe("$12.5|")
  })

  test("types a comma decimal in de-DE", () => {
    expect(type(eur, "12,5")).toBe("12,5| €")
  })

  test("types the Arabic decimal mark in ar-EG", () => {
    expect(type(arNum, "12٫5")).toBe("١٢٫٥|")
  })

  test("accepts the decimal mark as the first character", () => {
    expect(type(usd, ".")).toBe("$.|")
  })

  test("refuses a second decimal mark", () => {
    const result = edit(usd, "$1|2.5", "insertText", ".")
    expect(show(result)).toBe("$1|2.5")
    expect(result.rejected).toBe(".")
  })

  test("refuses a digit when the fraction is full", () => {
    const result = edit(usd, "$1.23|", "insertText", "4")
    expect(show(result)).toBe("$1.23|")
    expect(result.rejected).toBe("4")
  })

  test("pushes the last cent out when a digit is typed inside a full fraction", () => {
    const result = edit(usd, "$1.|23", "insertText", "4")
    expect(show(result)).toBe("$1.4|2")
    expect(result.rejected).toBe("3")
  })

  test("cuts the fraction to two digits when a mark is typed into an integer", () => {
    const result = edit(usd, "$1|,234", "insertText", ".")
    expect(show(result)).toBe("$1.|23")
    expect(result.rejected).toBe("4")
  })

  test("refuses the decimal mark for yen", () => {
    const result = edit(jpy, "￥12|", "insertText", ".")
    expect(show(result)).toBe("￥12|")
    expect(result.rejected).toBe(".")
  })

  test("joins integer and fraction when the mark is deleted", () => {
    expect(backspace(usd, "$1.|23")).toBe("$1|23")
  })

  test("regroups after the mark is deleted", () => {
    expect(backspace(usd, "$1,234.|56")).toBe("$123,4|56")
  })

  test("deletes the mark forward", () => {
    expect(del(usd, "$12|.5")).toBe("$12|5")
  })

  test("removes a trailing mark", () => {
    expect(backspace(usd, "$12.|")).toBe("$12|")
  })

  test("keeps a lone mark when its fraction is deleted", () => {
    expect(backspace(usd, "$.5|")).toBe("$.|")
  })

  test("clears the input when a lone mark is deleted", () => {
    expect(backspace(usd, "$.|")).toBe("|")
  })

  test("replaces a selection holding the mark with a new mark", () => {
    expect(type(usd, ".", "$1[23.4]5")).toBe("$1.|5")
  })
})

describe("number mask / leading zeros", () => {
  test("keeps leading zeros while typing", () => {
    expect(type(plain, "007")).toBe("007|")
  })

  test("drops leading zeros when editing ends", () => {
    expect(finishMask(plain, "007").value).toBe("7")
  })

  test("keeps one zero when only zeros are left", () => {
    expect(finishMask(plain, "00").value).toBe("0")
  })

  test("keeps the zero before a decimal mark", () => {
    expect(type(plain, "0.05")).toBe("0.05|")
  })

  test("drops extra zeros before a decimal mark when editing ends", () => {
    expect(finishMask(plain, "00.5").value).toBe("0.5")
  })

  test("puts the caret after a digit typed before a zero", () => {
    // NOTE: the zero stays until editing ends, where another mask overwrites it at once
    expect(type(plain, "5", "|0")).toBe("5|0")
  })

  test("groups leading zeros with the digits after them", () => {
    // NOTE: another mask leaves the zeros ungrouped; here they group so deleting `1` from `1,000,000` keeps its shape
    expect(type(usd, "000012345678")).toBe("$000,012,345,678|")
    expect(finishMask(usd, "$000,012,345,678").value).toBe("$12,345,678")
  })
})

describe("number mask / negatives", () => {
  test("shows a lone minus without the currency symbol", () => {
    expect(type(usd, "-")).toBe("-|")
  })

  test("keeps a lone minus in the raw value", () => {
    expect(edit(usd, "|", "insertText", "-").rawValue).toBe("-")
  })

  test("writes the minus before the dollar sign", () => {
    expect(type(usd, "-5")).toBe("-$5|")
  })

  test("types a minus followed by a decimal mark", () => {
    expect(type(usd, "-.5")).toBe("-$.5|")
  })

  test("makes the number negative when minus is typed in the middle", () => {
    expect(type(usd, "-", "$1,2|34")).toBe("-$1,2|34")
  })

  test("deletes the minus on backspace right after the dollar sign", () => {
    expect(backspace(usd, "-$|5")).toBe("$|5")
  })

  test("leaves a lone minus when the last digit is deleted", () => {
    expect(backspace(usd, "-$5|")).toBe("-|")
  })

  test("deletes a lone minus", () => {
    expect(backspace(usd, "-|")).toBe("|")
  })

  test("writes the minus before the digits and the euro suffix after", () => {
    expect(type(eur, "-5")).toBe("-5| €")
  })

  test("writes the minus after CHF with no space", () => {
    expect(type(chf, "-1234")).toBe("CHF-1'234|")
  })

  test("keeps the caret at the end when minus shortens the CHF prefix", () => {
    expect(type(chf, "-", "CHF 1'234|")).toBe("CHF-1'234|")
  })

  test("writes the U+2212 minus in fi-FI", () => {
    expect(type(fiNum, "-5")).toBe("−5|")
  })

  test("reads a pasted U+2212 minus in fi-FI", () => {
    expect(paste(fiNum, "|", "−5")).toBe("−5|")
  })

  test("writes the Arabic letter mark before the minus in ar-EG", () => {
    expect(type(arNum, "-12")).toBe("؜-١٢|")
  })

  test("refuses minus when negatives are off", () => {
    const result = edit(positiveOnly, "|", "insertText", "-")
    expect(show(result)).toBe("|")
    expect(result.rejected).toBe("-")
  })

  test("pastes a negative amount", () => {
    expect(paste(usd, "|", "-1,234.56")).toBe("-$1,234.56|")
  })
})

describe("number mask / currency prefix and suffix", () => {
  test("adds a digit typed after the euro suffix to the number", () => {
    expect(type(eur, "6", "5 €|")).toBe("56| €")
  })

  test("adds a digit typed before the dollar sign to the number", () => {
    expect(type(usd, "1", "|$5")).toBe("$1|5")
  })

  test("puts the caret after the digit when the prefix is added on the first keystroke", () => {
    expect(type(usd, "1")).toBe("$1|")
  })

  test("writes the Egyptian pound suffix with bidi marks", () => {
    expect(type(egp, "1234.5")).toBe("‏١٬٢٣٤٫٥| ج.م.‏")
  })

  test("ignores the dots inside the Egyptian pound suffix on paste", () => {
    const result = edit(egp, "|", "insertFromPaste", "‏١٬٢٣٤٫٥ ج.م.‏")
    expect(result.rawValue).toBe("1234.5")
  })

  test("ignores the dot inside the krone suffix on paste", () => {
    const result = edit(dkk, "|", "insertFromPaste", "1.234,5 kr.")
    expect(show(result)).toBe("1.234,5| kr.")
    expect(result.rawValue).toBe("1234.5")
  })

  test("writes the real prefix with a no-break space in pt-BR", () => {
    expect(type(brl, "1234,5")).toBe("R$ 1.234,5|")
  })

  test("writes CHF with a no-break space before positive amounts", () => {
    expect(type(chf, "1234.5")).toBe("CHF 1'234.5|")
  })

  test("pastes an fr-FR amount written with plain spaces", () => {
    const result = edit(frEur, "|", "insertFromPaste", "1 234,56 €")
    expect(show(result)).toBe("1 234,56| €")
    expect(result.rejected).toBe("")
  })
})

describe("number mask / percent", () => {
  // style "percent" multiplies by 100 ("50" => "5,000%"), so it is out of scope; unit "percent" shows the raw number
  test("types a percentage with the percent unit", () => {
    expect(type(percent, "12.5")).toBe("12.5|%")
  })

  test("deletes the digit before the percent sign", () => {
    expect(backspace(percent, "12.5%|")).toBe("12.|%")
  })
})

describe("number mask / paste", () => {
  test("pastes a formatted dollar amount", () => {
    expect(paste(usd, "|", "$1,234.56")).toBe("$1,234.56|")
  })

  test("pastes a plain decimal into a dollar input", () => {
    expect(paste(usd, "|", "1234.56")).toBe("$1,234.56|")
  })

  test("pastes a formatted euro amount", () => {
    expect(paste(eur, "|", "1.234,56 €")).toBe("1.234,56| €")
  })

  test("reads a lone dot as a group separator in de-DE", () => {
    const result = edit(eur, "|", "insertFromPaste", "1.234")
    expect(show(result)).toBe("1.234| €")
    expect(result.rawValue).toBe("1234")
  })

  test("refuses a paste with no digits", () => {
    const result = edit(usd, "$1|2", "insertFromPaste", "abc")
    expect(show(result)).toBe("$1|2")
    expect(result.rejected).toBe("abc")
  })

  test("keeps the digits of a paste and reports the rest", () => {
    const result = edit(usd, "|", "insertFromPaste", "12abc34")
    expect(show(result)).toBe("$1,234|")
    expect(result.rejected).toBe("abc")
  })

  test("replaces a selection with the pasted number", () => {
    expect(paste(usd, "[$1,234]", "99")).toBe("$99|")
  })

  test("trims spaces around a pasted number", () => {
    expect(paste(plain, "|", "    123456    ")).toBe("123,456|")
  })

  test("drops the fraction of a pasted amount for yen", () => {
    const result = edit(jpy, "|", "insertFromPaste", "1234.56")
    expect(show(result)).toBe("￥1,234|")
    expect(result.rejected).toBe(".56")
  })

  test("pastes a negative number with more than 24 digits", () => {
    const result = edit(usd, "|", "insertFromPaste", "-123456789012345678901234.56")
    expect(show(result)).toBe("-$123,456,789,012,345,678,901,234.56|")
    expect(result.rawValue).toBe("-123456789012345678901234.56")
  })
})

describe("number mask / select all and replace", () => {
  test("replaces everything with a typed digit", () => {
    expect(type(usd, "5", "[$1,234]")).toBe("$5|")
  })

  test("replaces everything with a decimal mark", () => {
    expect(type(usd, ".", "[$1,234.56]")).toBe("$.|")
  })

  test("replaces a negative amount with a positive digit", () => {
    expect(type(usd, "5", "[-$1,234]")).toBe("$5|")
  })
})

describe("number mask / huge numbers", () => {
  test("keeps a 24 digit raw value exact", () => {
    expect(edit(plain, "12,345,678,901,234,567,890,123|", "insertText", "4").rawValue).toBe("123456789012345678901234")
  })

  test("keeps 2^53 + 1 exact with cents", () => {
    expect(type(usd, "9007199254740993.25")).toBe("$9,007,199,254,740,993.25|")
  })

  test("groups a huge integer by lakh", () => {
    expect(type(inr, "123456789012345678901234")).toBe("₹1,23,45,67,89,01,23,45,67,89,01,234|")
  })

  test("formats a huge negative raw value", () => {
    expect(formatMask(usd, "-9007199254740993.25")).toBe("-$9,007,199,254,740,993.25")
  })
})

describe("number mask / conform", () => {
  test("formats an autofilled plain number", () => {
    expect(conform(usd, "1234.5|")).toBe("$1,234.5|")
  })

  test("keeps the trailing zero of autofilled cents", () => {
    expect(conform(usd, "$1,234.50|")).toBe("$1,234.50|")
  })

  test("formats an autofilled de-DE number", () => {
    expect(conform(eur, "1234,56|")).toBe("1.234,56| €")
  })

  test("keeps the caret between the same digits", () => {
    expect(conform(usd, "12|34")).toBe("$1,2|34")
  })

  test("writes Arabic-Indic digits for autofilled Latin digits", () => {
    expect(conform(arNum, "1234|")).toBe("١٬٢٣٤|")
  })
})

describe("number mask / format", () => {
  test("formats an empty raw value as empty text", () => {
    expect(formatMask(usd, "")).toBe("")
  })

  test("formats a raw value with the typed fraction length", () => {
    expect(formatMask(usd, "1234.5")).toBe("$1,234.5")
  })

  test("formats a negative fraction in ar-EG", () => {
    expect(formatMask(arNum, "-0.5")).toBe("؜-٠٫٥")
  })
})

describe("number mask / complete", () => {
  test("is not complete with a lone minus", () => {
    expect(edit(usd, "|", "insertText", "-").complete).toBe(false)
  })

  test("is complete with one digit", () => {
    expect(edit(usd, "|", "insertText", "5").complete).toBe(true)
  })
})

describe("number mask / keyboard and paste quirks", () => {
  test("keeps zeros exposed by deleting the leading digit", () => {
    expect(backspace(plain, "1|,000,000")).toBe("|000,000")
  })

  test("replaces a deleted leading digit without losing the zeros", () => {
    expect(type(plain, "2", "|000,000")).toBe("2|,000,000")
  })

  test("drops exposed leading zeros when editing ends", () => {
    expect(finishMask(plain, "000,000").value).toBe("0")
  })

  test("keeps the caret after a leading zero typed before a digit", () => {
    // NOTE: another mask refuses the zero; here it stays until editing ends, with the caret after it
    expect(type(plain, "0", "|5")).toBe("0|5")
  })

  test("moves the caret over the mark when the mark is typed right before it", () => {
    expect(type(usd, ".", "$12|.5")).toBe("$12.|5")
  })

  test("makes a negative number positive when minus is typed again", () => {
    expect(type(usd, "-", "-$1,2|34")).toBe("$1,2|34")
  })

  test("reads a typed dot as the decimal mark in de-DE", () => {
    expect(type(deNum, "12.5")).toBe("12,5|")
  })

  test("refuses a typed dot when de-DE already has a decimal mark", () => {
    const result = edit(deNum, "12,5|", "insertText", ".")
    expect(show(result)).toBe("12,5|")
    expect(result.rejected).toBe(".")
  })

  test("skips a typed comma in en-US, where it groups", () => {
    // NOTE: another mask turns it into the decimal mark; here `,` stays a group separator, so typing `1,234` stays whole
    expect(type(plain, "12,5")).toBe("125|")
  })

  test("reads a typed dot as the decimal mark in ar-EG", () => {
    expect(type(arNum, "12.5")).toBe("١٢٫٥|")
  })

  test("reads a pasted plain decimal in de-DE", () => {
    expect(paste(eur, "|", "1234.56")).toBe("1.234,56| €")
  })

  test("reads a pasted en-US amount in de-DE", () => {
    expect(paste(eur, "|", "1,234.56")).toBe("1.234,56| €")
  })

  test("reads a pasted de-DE amount in en-US", () => {
    expect(paste(plain, "|", "1.234,56")).toBe("1,234.56|")
  })

  test("reads a pasted plain decimal in ar-EG", () => {
    expect(paste(egp, "|", "1234.5")).toBe("‏١٬٢٣٤٫٥| ج.م.‏")
  })

  test("accepts fullwidth digits from a Japanese IME", () => {
    expect(type(jpy, "１２３４")).toBe("￥1,234|")
  })

  test("accepts Arabic-Indic digits in en-US", () => {
    expect(type(plain, "١٢")).toBe("12|")
  })

  test("accepts Persian digits in ar-EG", () => {
    expect(type(arNum, "۱۲")).toBe("١٢|")
  })

  test("reads U+2212 as minus in en-US", () => {
    expect(type(plain, "−5")).toBe("-5|")
  })

  test("skips a typographic apostrophe as the de-CH group separator", () => {
    const result = edit(chNum, "|", "insertFromPaste", "1’234’567")
    expect(show(result)).toBe("1'234'567|")
    expect(result.rejected).toBe("")
  })
})
