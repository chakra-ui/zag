import { describe, expect, test } from "vitest"
import { createPatternMask, formatMask } from "../../src/mask"
import { applyMaskEdit, conformMask } from "../../src/mask/edit"
import { backspace, conform, del, edit, paste, type } from "./helpers"

/*
 * The caret stays where it is when the text before it didn't change, and otherwise goes right after the same raw
 * characters. Lines marked NOTE are where other masks behave differently.
 */

const phone = createPatternMask("(999) 999-9999")
const intl = createPatternMask("+1 (999) 999-9999")
const ru = createPatternMask("+7 (999) 999-99-99")
const ssn = createPatternMask("999-99-9999")
const date = createPatternMask("99/99/9999")
const dash = createPatternMask("9-9")
const dashes = createPatternMask("9-9--9")
const twoLiteral = createPatternMask("92 99")
const leadingDigits = createPatternMask("02.999.999")
const rtlDate = createPatternMask("99‏/99‏/9999")
const code = createPatternMask("999 999")

const card = createPatternMask((raw) => (/^3[47]/.test(raw) ? "9999 999999 99999" : "9999 9999 9999 9999"))
const longCard = createPatternMask((raw) => (raw.length > 16 ? "9999 9999 9999 9999 999" : "9999 9999 9999 9999"))
const taxId = createPatternMask((raw) => (raw.length > 11 ? "99.999.999/9999-99" : "999.999.999-99"))

const nanp = createPatternMask(["(", /[2-9]/, /\d/, /\d/, ")", " ", /[2-9]/, /\d/, /\d/, "-", /\d/, /\d/, /\d/, /\d/])
const expiry = createPatternMask([/[01]/, /\d/, "/", /\d/, /\d/])

const plate = createPatternMask("AA-9999", { tokens: { A: /[A-Z]/ } })
const mac = createPatternMask("HH:HH:HH:HH:HH:HH", { tokens: { H: /[0-9a-fA-F]/ } })
const postal = createPatternMask("a9a 9a9")
const alnum = createPatternMask("****-****")

describe("pattern mask / typing", () => {
  test("types a full phone number", () => {
    expect(type(phone, "5551234567")).toBe("(555) 123-4567|")
  })

  test("writes the leading literal with the first digit", () => {
    expect(type(phone, "5")).toBe("(5|")
  })

  test("doesn't write the literals after a group until a digit follows", () => {
    // NOTE: other masks write ") " here
    expect(type(phone, "555")).toBe("(555|")
  })

  test("writes the literals between groups when the next digit comes", () => {
    expect(type(phone, "5551")).toBe("(555) 1|")
  })

  test("absorbs literals the user types along with the digits", () => {
    expect(type(phone, "(555) 1")).toBe("(555) 1|")
  })

  test("shows a typed literal at the end", () => {
    const result = edit(phone, "(555|", "insertText", ")")
    expect(result.value).toBe("(555)")
    expect(result.caret).toBe(5)
    expect(result.rejected).toBe("")
  })

  test("types a social security number", () => {
    expect(type(ssn, "123456789")).toBe("123-45-6789|")
  })

  test("types a date", () => {
    expect(type(date, "12312024")).toBe("12/31/2024|")
  })

  test("reports the raw value", () => {
    expect(edit(phone, "(555) 123-456|", "insertText", "7").rawValue).toBe("5551234567")
  })

  test("reports complete when the last slot fills", () => {
    expect(edit(phone, "(555) 123-456|", "insertText", "7").complete).toBe(true)
  })

  test("reports incomplete while slots are empty", () => {
    expect(edit(phone, "(555) 123-45|", "insertText", "6").complete).toBe(false)
  })

  test("reports incomplete again after deleting from a full value", () => {
    expect(edit(phone, "(555) 123-4567|", "deleteContentBackward").complete).toBe(false)
  })
})

describe("pattern mask / caret after insert", () => {
  test("puts the caret after a digit typed in the middle of a group", () => {
    expect(type(phone, "4", "(55|5")).toBe("(554|) 5")
  })

  test("puts the caret after a digit typed right after a literal", () => {
    expect(type(phone, "4", "(555) |123")).toBe("(555) 4|12-3")
  })

  test("skips the literal when typing right before it", () => {
    expect(type(phone, "4", "(555|) 123")).toBe("(555) 4|12-3")
  })

  test("skips the literal for a short pattern", () => {
    const mask = createPatternMask("99-99")
    expect(type(mask, "0", "12|-3")).toBe("12-0|3")
  })

  test("puts the caret after a digit typed before the leading literal", () => {
    expect(type(phone, "4", "|(555")).toBe("(4|55) 5")
  })

  test("keeps the caret when a typed char is rejected", () => {
    expect(type(phone, "a", "(5|55) 123")).toBe("(5|55) 123")
  })
})

describe("pattern mask / literals", () => {
  test("writes a multi-char leading literal with the first digit", () => {
    expect(type(intl, "5")).toBe("+1 (5|")
  })

  test("absorbs the country code typed before the number", () => {
    expect(type(intl, "15551234567")).toBe("+1 (555) 123-4567|")
  })

  test("accepts the number typed without the country code", () => {
    expect(type(intl, "5551234567")).toBe("+1 (555) 123-4567|")
  })

  test("absorbs a typed plus sign and country code", () => {
    expect(type(intl, "+15")).toBe("+1 (5|")
  })

  test("types into a group after consecutive literals", () => {
    expect(type(dashes, "123")).toBe("1-2--3|")
  })

  test("doesn't write consecutive literals until a digit follows", () => {
    expect(type(dashes, "12")).toBe("1-2|")
  })

  test("absorbs consecutive literals the user types", () => {
    expect(type(dashes, "12--3")).toBe("1-2--3|")
  })

  test("writes the trailing literals once the value is complete", () => {
    const price = createPatternMask("9.99 USD")
    expect(type(price, "12")).toBe("1.2|")
    expect(type(price, "123")).toBe("1.23| USD")
  })

  test("treats an escaped token as a literal", () => {
    const mask = createPatternMask("+\\9 999")
    expect(type(mask, "123")).toBe("+9 123|")
  })

  test("absorbs the escaped literal when the user types it", () => {
    const mask = createPatternMask("+\\9 999")
    expect(type(mask, "9123")).toBe("+9 123|")
  })

  test("treats an escaped letter token as a literal", () => {
    const mask = createPatternMask("\\a99")
    expect(type(mask, "12")).toBe("a12|")
  })

  test("treats an escaped backslash as a literal backslash", () => {
    const mask = createPatternMask("99\\\\99")
    expect(type(mask, "1234")).toBe("12\\34|")
  })

  test("shows a typed digit that equals the next literal", () => {
    expect(type(twoLiteral, "12")).toBe("12|")
  })

  test("puts a digit that doesn't match the next literal in the next slot", () => {
    expect(type(twoLiteral, "13")).toBe("12 3|")
  })

  test("reads a digit literal and rejects chars past the end", () => {
    expect(twoLiteral.clean("12345")).toEqual({ raw: "134", rejected: "5", tail: "" })
  })

  test("types through invisible multi-char literals", () => {
    expect(type(rtlDate, "15082008")).toBe("15‏/08‏/2008|")
  })

  test("drops a multi-char trailing literal on backspace", () => {
    // NOTE: another mask keeps "15‏/08‏/" for one more keystroke; here the literal goes with the digit
    expect(backspace(rtlDate, "15‏/08‏/2|")).toBe("15‏/08|")
  })

  test("reports where each raw char sits", () => {
    expect(phone.format("5551")).toEqual({ value: "(555) 1", positions: [1, 2, 3, 6] })
  })

  test("formats an empty raw value as empty text", () => {
    expect(formatMask(phone, "")).toBe("")
  })

  test("formats a partial raw value", () => {
    expect(formatMask(intl, "555")).toBe("+1 (555")
  })
})

describe("pattern mask / country code literals", () => {
  test("starts the number with the first typed digit", () => {
    expect(type(ru, "9")).toBe("+7 (9|")
  })

  test("shows the country code when its digit is typed first", () => {
    expect(type(ru, "7")).toBe("+7|")
  })

  test("keeps the second typed country-code digit as the number", () => {
    // NOTE: a clean() that absorbs literals greedily swallows every leading 7, so a number like +7 (7xx) can't be typed
    expect(type(ru, "77")).toBe("+7 (7|")
  })

  test("pastes a number with the country code", () => {
    expect(paste(ru, "|", "79161234567")).toBe("+7 (916) 123-45-67|")
  })

  test("pastes a number without the country code", () => {
    expect(paste(ru, "|", "9161234567")).toBe("+7 (916) 123-45-67|")
  })

  test("doesn't know about the 8 trunk prefix", () => {
    // NOTE: another mask turns 89123456789 into +7 (912) 345-67-89 with a hook; here the 8 is a digit
    const result = edit(ru, "|", "insertFromPaste", "8 916 123 45 67")
    expect(result.value).toBe("+7 (891) 612-34-56")
    // The extra 7 matches the pattern's own literal, so it's skipped rather than refused
    expect(result.rejected).toBe("")
  })

  test("keeps a leading digit when an unformatted paste has exactly enough digits", () => {
    expect(paste(ru, "|", "7012345678")).toBe("+7 (701) 234-56-78|")
  })

  test("pastes a value that starts with digit literals", () => {
    expect(paste(leadingDigits, "|", "02.024.900")).toBe("02.024.900|")
  })

  test("keeps leading digits of an unformatted paste with exactly enough digits", () => {
    expect(paste(leadingDigits, "|", "024900")).toBe("02.024.900|")
  })
})

describe("pattern mask / backspace and delete", () => {
  test("backspace removes the last digit", () => {
    expect(backspace(phone, "(555) 1|")).toBe("(555|")
  })

  test("backspace on the only digit clears the leading literal", () => {
    expect(backspace(phone, "(5|")).toBe("|")
  })

  test("backspace on the only digit clears a multi-char leading literal", () => {
    expect(backspace(intl, "+1 (5|")).toBe("|")
  })

  test("backspace inside a group shifts later digits left", () => {
    expect(backspace(phone, "(555) 12|3-4567")).toBe("(555) 1|34-567")
  })

  test("backspace right after a literal deletes the digit before it", () => {
    // NOTE: other masks leave the value alone and only move the caret
    expect(backspace(phone, "(555) |123")).toBe("(55|1) 23")
  })

  test("backspace right after a dash deletes the digit before it", () => {
    expect(backspace(phone, "(555) 123-|4567")).toBe("(555) 12|4-567")
  })

  test("backspace after consecutive literals deletes the digit before them", () => {
    expect(backspace(dashes, "1-2--|3")).toBe("1-|3")
  })

  test("backspace at the start does nothing", () => {
    expect(backspace(phone, "|(555) 123")).toBe("|(555) 123")
  })

  test("backspace after the leading literal keeps the value", () => {
    const result = edit(phone, "(|555", "deleteContentBackward")
    expect(result.value).toBe("(555")
    expect(result.rawValue).toBe("555")
  })

  test("backspace at the end of a full value", () => {
    expect(backspace(phone, "(555) 123-4567|")).toBe("(555) 123-456|")
  })

  test("backspace on the first of two digits", () => {
    expect(backspace(dash, "1|-2")).toBe("|2")
  })

  test("backspace after the only literal of a short mask deletes the first digit", () => {
    // NOTE: another mask keeps "1-2" here
    expect(backspace(dash, "1-|2")).toBe("|2")
  })

  test("delete removes the digit after the caret", () => {
    expect(del(phone, "(555) |123")).toBe("(555) |23")
  })

  test("delete before a literal removes the digit after it", () => {
    // NOTE: another mask leaves the value alone
    expect(del(phone, "(555|) 123")).toBe("(555|) 23")
  })

  test("delete before a dash removes the digit after it", () => {
    expect(del(phone, "(555) 123|-4567")).toBe("(555) 123|-567")
  })

  test("delete before consecutive literals removes the digit after them", () => {
    expect(del(dashes, "1-2|--3")).toBe("1-2|")
  })

  test("delete on the first digit keeps the leading literal", () => {
    expect(del(phone, "(|555) 1")).toBe("(|551")
  })

  test("delete at the end does nothing", () => {
    expect(del(phone, "(555|")).toBe("(555|")
  })

  test("delete at the start of a short mask", () => {
    expect(del(dash, "|1-2")).toBe("|2")
  })

  test("delete before the only literal of a short mask removes the last digit", () => {
    // NOTE: another mask keeps "1-2" here
    expect(del(dash, "1|-2")).toBe("1|")
  })
})

describe("pattern mask / selection", () => {
  test("backspace on a selection that spans literals", () => {
    expect(backspace(phone, "(5[55) 1]23-4567")).toBe("(5|23) 456-7")
  })

  test("backspace on a selection of literals only keeps the value", () => {
    expect(backspace(phone, "(555[) ]123")).toBe("(555|) 123")
  })

  test("backspace on the whole value clears it", () => {
    expect(backspace(phone, "[(555) 123-4567]")).toBe("|")
  })

  test("delete on a selection removes it", () => {
    expect(del(phone, "(5[55]) 123")).toBe("(5|12) 3")
  })

  test("typing over the whole value starts over", () => {
    expect(type(phone, "9", "[(555) 123-4567]")).toBe("(9|")
  })

  test("typing over a selection that spans a literal", () => {
    expect(type(phone, "9", "(55[5) 1]23")).toBe("(559|) 23")
  })

  test("a rejected char typed over a selection keeps the selection's text", () => {
    // NOTE: the native input would delete the selection; another mask refuses the whole edit too
    const result = edit(phone, "(5[55]) 123", "insertText", "a")
    expect(result.value).toBe("(555) 123")
    expect(result.rejected).toBe("a")
  })

  test("cut removes the selection", () => {
    const result = edit(phone, "(555) [123]-4567", "deleteByCut")
    expect(result.value).toBe("(555) 456-7")
    expect(result.caret).toBe(6)
  })
})

describe("pattern mask / word and line deletes", () => {
  test("delete word backward at the end removes the last group", () => {
    // NOTE: another mask splits words on whitespace only and would remove "123-4567"
    expect(edit(phone, "(555) 123-4567|", "deleteWordBackward").value).toBe("(555) 123")
  })

  test("delete word backward right after a literal removes the group before it", () => {
    const result = edit(phone, "(555) 123-|4567", "deleteWordBackward")
    expect(result.value).toBe("(555) 456-7")
    expect(result.caret).toBe(6)
  })

  test("delete word backward in the middle of a group removes to the group start", () => {
    const result = edit(phone, "(555) 12|3-4567", "deleteWordBackward")
    expect(result.value).toBe("(555) 345-67")
    expect(result.caret).toBe(6)
  })

  test("delete word forward removes the next group", () => {
    const result = edit(phone, "(555) |123-4567", "deleteWordForward")
    expect(result.value).toBe("(555) 456-7")
    expect(result.caret).toBe(6)
  })

  test("delete word forward before a literal removes the group after it", () => {
    const result = edit(phone, "(555|) 123-4567", "deleteWordForward")
    expect(result.value).toBe("(555) 456-7")
    expect(result.caret).toBe(4)
  })

  test("delete word backward on a selection removes only the selection", () => {
    const result = edit(phone, "(5[55]) 123", "deleteWordBackward")
    expect(result.value).toBe("(512) 3")
    expect(result.caret).toBe(2)
  })

  test("delete soft line backward removes everything before the caret", () => {
    const result = edit(phone, "(555) 12|3-4567", "deleteSoftLineBackward")
    expect(result.value).toBe("(345) 67")
    expect(result.caret).toBe(1)
  })

  test("delete soft line forward removes everything after the caret", () => {
    const result = edit(phone, "(555) 12|3-4567", "deleteSoftLineForward")
    expect(result.value).toBe("(555) 12")
    expect(result.caret).toBe(8)
  })

  test("delete hard line backward at the end clears the value", () => {
    expect(edit(phone, "(555) 123|", "deleteHardLineBackward").value).toBe("")
  })

  test("delete hard line forward at the start clears the value", () => {
    expect(edit(phone, "|(555) 123", "deleteHardLineForward").value).toBe("")
  })
})

describe("pattern mask / paste", () => {
  test("pastes unformatted digits", () => {
    expect(paste(phone, "|", "5551234567")).toBe("(555) 123-4567|")
  })

  test("pastes formatted text", () => {
    expect(paste(phone, "|", "(555) 123-4567")).toBe("(555) 123-4567|")
  })

  test("pastes digits split by literals the pattern uses elsewhere", () => {
    const result = edit(phone, "|", "insertFromPaste", "555-123-4567")
    expect(result.value).toBe("(555) 123-4567")
    expect(result.rejected).toBe("")
  })

  test("reports separators the pattern doesn't use as rejected", () => {
    const result = edit(phone, "|", "insertFromPaste", "555.123.4567")
    expect(result.value).toBe("(555) 123-4567")
    expect(result.rejected).toBe("..")
  })

  test("pastes part of a number", () => {
    expect(paste(phone, "|", "555")).toBe("(555|")
  })

  test("pastes into the middle and puts the caret after the pasted text", () => {
    expect(paste(phone, "(55|5", "12")).toBe("(551) 2|5")
  })

  test("pastes over a selection", () => {
    expect(paste(phone, "(555) [123]-4567", "999")).toBe("(555) 999|-4567")
  })

  test("pastes past the end and reports the overflow", () => {
    const result = edit(phone, "(555) 123-45|", "insertFromPaste", "6789")
    expect(result.value).toBe("(555) 123-4567")
    expect(result.rejected).toBe("89")
  })

  test("pastes into the middle and pushes the last digit off the end", () => {
    // NOTE: this drops the user's existing last digit, not the pasted one
    const result = edit(phone, "(5|55) 123-456", "insertFromPaste", "99")
    expect(result.value).toBe("(599) 551-2345")
    expect(result.caret).toBe(4)
    expect(result.rejected).toBe("6")
  })

  test("refuses a paste into a full value with a collapsed caret", () => {
    const result = edit(phone, "(555) 123-4567|", "insertFromPaste", "1")
    expect(result.value).toBe("(555) 123-4567")
    expect(result.rejected).toBe("1")
  })

  test("reports letters around a pasted number as rejected", () => {
    const result = edit(phone, "|", "insertFromPaste", "abc5551234567xyz")
    expect(result.value).toBe("(555) 123-4567")
    expect(result.rejected).toBe("abcxyz")
  })

  test("skips a trailing newline silently", () => {
    const result = edit(phone, "|", "insertFromPaste", "5551234567\n")
    expect(result.value).toBe("(555) 123-4567")
    expect(result.rejected).toBe("")
  })

  test("pastes a number with the country code into an international mask", () => {
    expect(paste(intl, "|", "15551234567")).toBe("+1 (555) 123-4567|")
  })

  test("pastes a formatted international number", () => {
    expect(paste(intl, "|", "+1 (555) 123-4567")).toBe("+1 (555) 123-4567|")
  })

  test("pastes an international number with spaces", () => {
    expect(paste(intl, "|", "+1 555 123 4567")).toBe("+1 (555) 123-4567|")
  })

  test("takes a country code as a digit when the mask has none", () => {
    // NOTE: the 1 lands in the area code and the last digit falls off; only a mask with the code fixes it
    const result = edit(phone, "|", "insertFromPaste", "+1 555 123 4567")
    expect(result.value).toBe("(155) 512-3456")
    expect(result.rejected).toBe("+7")
  })

  test("a paste with no data keeps the value", () => {
    expect(edit(phone, "(555|", "insertFromPaste", "").value).toBe("(555")
  })

  test("leaves a drop to the browser", () => {
    expect(
      applyMaskEdit(phone, {
        value: "",
        selectionStart: 0,
        selectionEnd: 0,
        inputType: "insertFromDrop",
        data: "5551234567",
      }),
    ).toBeUndefined()
    expect(conform(phone, "5551234567|")).toBe("(555) 123-4567|")
  })

  test("leaves a replacement text edit to the browser", () => {
    const result = applyMaskEdit(phone, {
      value: "(555) 123-4567",
      selectionStart: 0,
      selectionEnd: 14,
      inputType: "insertReplacementText",
      data: "(555) 987-6543",
    })
    expect(result).toBeUndefined()
  })
})

describe("pattern mask / rejected chars", () => {
  test("rejects a letter in a digit slot", () => {
    const result = edit(phone, "|", "insertText", "a")
    expect(result.value).toBe("")
    expect(result.caret).toBe(0)
    expect(result.rejected).toBe("a")
  })

  test("shows a typed space the pattern uses next", () => {
    const result = edit(phone, "(555|", "insertText", " ")
    expect(result.value).toBe("(555) ")
    expect(result.rejected).toBe("")
  })

  test("rejects a symbol the pattern doesn't use", () => {
    const result = edit(phone, "(555|", "insertText", ".")
    expect(result.value).toBe("(555")
    expect(result.rejected).toBe(".")
  })

  test("rejects a digit in a letter slot", () => {
    expect(edit(postal, "|", "insertText", "1").rejected).toBe("1")
  })

  test("rejects the period from an Android double-space and keeps every digit", () => {
    expect(backspace(phone, "(555) |")).toBe("(555|")
    const result = edit(phone, "(555|", "insertText", ". ")
    expect(result.value).toBe("(555) ")
    expect(result.rejected).toBe(".")
  })

  test("reads full-width digits", () => {
    expect(type(phone, "５５５")).toBe("(555|")
  })

  test("clean keeps digits and skips the pattern's literals", () => {
    expect(phone.clean("(555) 123-4567")).toEqual({ raw: "5551234567", rejected: "", tail: "" })
  })

  test("clean rejects digits past the end", () => {
    expect(phone.clean("55512345678")).toEqual({ raw: "5551234567", rejected: "8", tail: "" })
  })

  test("clean rejects a letter", () => {
    expect(phone.clean("555a")).toEqual({ raw: "555", rejected: "a", tail: "" })
  })
})

describe("pattern mask / full mask", () => {
  test("refuses a digit typed at the end of a full value", () => {
    const result = edit(phone, "(555) 123-4567|", "insertText", "8")
    expect(result.value).toBe("(555) 123-4567")
    expect(result.caret).toBe(14)
    expect(result.rejected).toBe("8")
    expect(result.complete).toBe(true)
  })

  test("shifts a digit typed in the middle of a full value", () => {
    expect(type(phone, "9", "(555) 12|3-4567")).toBe("(555) 129|-3456")
  })

  test("shifts a digit typed at the start of a full value", () => {
    expect(type(phone, "9", "|(202) 555-0123")).toBe("(9|20) 255-5012")
  })

  test("replaces a selected digit in a full value", () => {
    expect(type(phone, "9", "(555) 12[3]-4567")).toBe("(555) 129|-4567")
  })

  test("isComplete is false one digit short", () => {
    expect(phone.isComplete("555123456")).toBe(false)
  })

  test("isComplete is true when every slot is filled", () => {
    expect(phone.isComplete("5551234567")).toBe(true)
  })
})

describe("pattern mask / dynamic masks", () => {
  test("groups a Visa number 4-4-4-4", () => {
    expect(type(card, "4111111111111111")).toBe("4111 1111 1111 1111|")
  })

  test("groups an Amex number 4-6-5", () => {
    expect(type(card, "378282246310005")).toBe("3782 822463 10005|")
  })

  test("switches to the Amex groups while typing", () => {
    expect(type(card, "37828224631")).toBe("3782 822463 1|")
  })

  test("an Amex number is complete at 15 digits", () => {
    expect(edit(card, "3782 822463 1000|", "insertText", "5").complete).toBe(true)
  })

  test("a Visa number is incomplete at 15 digits", () => {
    expect(card.isComplete("411111111111111")).toBe(false)
  })

  test("refuses a 16th digit for Amex", () => {
    const result = edit(card, "3782 822463 10005|", "insertText", "1")
    expect(result.value).toBe("3782 822463 10005")
    expect(result.rejected).toBe("1")
  })

  test("regroups as Visa when the leading 3 is deleted", () => {
    expect(backspace(card, "3|782 822463 10005")).toBe("|7828 2246 3100 05")
  })

  test("regroups as Amex when the first digits are replaced", () => {
    const result = edit(card, "[41]11 1111 1111 1111", "insertFromPaste", "37")
    expect(result.value).toBe("3711 111111 11111")
    expect(result.caret).toBe(2)
    expect(result.rejected).toBe("1")
  })

  test("switches to the longer pattern on the 12th digit", () => {
    expect(type(taxId, "2", "123.456.789-01|")).toBe("12.345.678/9012|")
  })

  test("types an 11-digit tax id", () => {
    expect(type(taxId, "12345678901")).toBe("123.456.789-01|")
  })

  test("switches back to the shorter pattern on backspace", () => {
    expect(backspace(taxId, "12.345.678/9012|")).toBe("123.456.789-01|")
  })

  test("pastes 14 digits into the longer pattern", () => {
    expect(paste(taxId, "|", "12345678901234")).toBe("12.345.678/9012-34|")
  })

  test("clean picks the pattern for the raw value it builds", () => {
    // NOTE: clean() must call the function with the raw value plus the next char, or the 12th digit is rejected
    expect(taxId.clean("12345678901234").raw).toBe("12345678901234")
  })

  test("grows a card number to 19 digits", () => {
    expect(type(longCard, "1234567890123456789")).toBe("1234 5678 9012 3456 789|")
  })

  test("stops a card number at 19 digits", () => {
    expect(type(longCard, "0000000000000000000000000")).toBe("0000 0000 0000 0000 000|")
  })
})

describe("pattern mask / array masks", () => {
  test("types a number into RegExp slots", () => {
    expect(type(nanp, "2125551234")).toBe("(212) 555-1234|")
  })

  test("rejects an area code starting with 1", () => {
    const result = edit(nanp, "|", "insertText", "1")
    expect(result.value).toBe("")
    expect(result.rejected).toBe("1")
  })

  test("rejects an exchange starting with 0", () => {
    const result = edit(nanp, "(212|", "insertText", "0")
    expect(result.value).toBe("(212")
    expect(result.rejected).toBe("0")
  })

  test("drops a bad first digit from a paste and keeps the rest", () => {
    expect(paste(nanp, "|", "1212555")).toBe("(212) 555|")
  })

  test("types an expiry date", () => {
    expect(type(expiry, "1225")).toBe("12/25|")
  })

  test("absorbs a typed slash in an expiry date", () => {
    expect(type(expiry, "12/25")).toBe("12/25|")
  })

  test("accepts every char for a RegExp slot with the global flag", () => {
    const mask = createPatternMask([/\d/g, /\d/g, /\d/g])
    expect(type(mask, "111")).toBe("111|")
  })

  test("rejects a month starting with 2", () => {
    expect(edit(expiry, "|", "insertText", "2").rejected).toBe("2")
  })
})

describe("pattern mask / custom tokens", () => {
  test("types a plate with an uppercase token", () => {
    expect(type(plate, "AB1234")).toBe("AB-1234|")
  })

  test("rejects lowercase for an uppercase token", () => {
    expect(edit(plate, "|", "insertText", "a").rejected).toBe("a")
  })

  test("types a MAC address with a hex token", () => {
    expect(type(mac, "0a1b2c")).toBe("0a:1b:2c|")
  })

  test("types a postal code with letter and digit tokens", () => {
    expect(type(postal, "K1A0B1")).toBe("K1A 0B1|")
  })

  test("absorbs the space typed in a postal code", () => {
    expect(type(postal, "K1A 0B1")).toBe("K1A 0B1|")
  })

  test("types letters and digits into star slots", () => {
    expect(type(alnum, "ab12cd34")).toBe("ab12-cd34|")
  })

  test("rejects a symbol in a star slot", () => {
    expect(edit(alnum, "|", "insertText", "!").rejected).toBe("!")
  })
})

describe("pattern mask / conform", () => {
  test("formats autofilled digits", () => {
    expect(conform(phone, "5551234567|")).toBe("(555) 123-4567|")
  })

  test("leaves formatted text alone", () => {
    expect(conform(phone, "(555) 123-4567|")).toBe("(555) 123-4567|")
  })

  test("keeps the caret after the same raw char", () => {
    expect(conform(phone, "555|1234567")).toBe("(555|) 123-4567")
  })

  test("keeps a trailing literal the text already has", () => {
    expect(conform(phone, "(555) |")).toBe("(555) |")
  })

  test("reports autofilled digits past the end", () => {
    const result = conformMask(phone, "555123456789", 12)
    expect(result.value).toBe("(555) 123-4567")
    expect(result.rejected).toBe("89")
  })

  test("keeps an empty value empty", () => {
    expect(conform(phone, "|")).toBe("|")
  })

  test("formats an autofilled number with a plus and country code", () => {
    expect(conform(intl, "+15551234567|")).toBe("+1 (555) 123-4567|")
  })

  test("formats an autofilled national number", () => {
    expect(conform(intl, "(555) 123-4567|")).toBe("+1 (555) 123-4567|")
  })

  test("cuts an autofilled four-digit year in a two-digit expiry", () => {
    // NOTE: needs a preprocessing hook to map 2025 to 25; the pattern alone can't tell
    expect(conform(expiry, "01/2025|")).toBe("01/20|")
  })

  test("formats a one-time code filled by Safari", () => {
    expect(conform(code, "123456|")).toBe("123 456|")
  })

  test("drops IME text left in the value", () => {
    expect(conform(phone, "555あ|")).toBe("(555|")
  })
})

describe("pattern mask / unhandled input types", () => {
  test("leaves undo to the browser", () => {
    const result = applyMaskEdit(phone, {
      value: "(555",
      selectionStart: 4,
      selectionEnd: 4,
      inputType: "historyUndo",
    })
    expect(result).toBeUndefined()
  })

  test("leaves composition text to the browser", () => {
    const result = applyMaskEdit(phone, {
      value: "(555",
      selectionStart: 4,
      selectionEnd: 4,
      inputType: "insertCompositionText",
      data: "1",
    })
    expect(result).toBeUndefined()
  })

  test("leaves a drag's delete to the browser", () => {
    // NOTE: deleteByDrag is left to the browser, or dropping inside the input breaks
    const result = applyMaskEdit(phone, {
      value: "(555) 123",
      selectionStart: 6,
      selectionEnd: 9,
      inputType: "deleteByDrag",
    })
    expect(result).toBeUndefined()
  })
})

describe("pattern mask / huge paste", () => {
  test("reads only the start of a huge paste", () => {
    const result = edit(phone, "|", "insertFromPaste", "5".repeat(1_000_000))
    expect(result.value).toBe("(555) 555-5555")
    expect(result.rejected).toHaveLength(1024 - 10)
  })
})
