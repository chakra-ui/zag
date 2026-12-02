export function isCaretAtStart(input: HTMLInputElement | HTMLTextAreaElement | null) {
  if (!input) return false
  try {
    return input.selectionStart === 0 && input.selectionEnd === 0
  } catch {
    return input.value === ""
  }
}

export function isCaretAtEnd(input: HTMLInputElement | HTMLTextAreaElement | null) {
  if (!input) return false
  try {
    const length = input.value.length
    return input.selectionStart === length && input.selectionEnd === length
  } catch {
    return input.value === ""
  }
}

export function setCaretToEnd(input: HTMLInputElement | HTMLTextAreaElement | null) {
  if (!input) return
  try {
    if (input.ownerDocument.activeElement !== input) return
    const len = input.value.length
    input.setSelectionRange(len, len)
  } catch {}
}

export function selectTextFrom(input: HTMLInputElement | HTMLTextAreaElement | null, start: number) {
  if (!input) return
  try {
    if (input.ownerDocument.activeElement !== input) return
    input.setSelectionRange(start, input.value.length)
  } catch {}
}
