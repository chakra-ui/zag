/** Opens an empty window with the page's styles, and returns its document */
export function openPopupWindow() {
  const popup = window.open("", "", "popup,width=600,height=500")
  if (!popup) return null

  const rules = Array.from(document.styleSheets).flatMap((sheet) => Array.from(sheet.cssRules))
  const style = popup.document.createElement("style")
  style.textContent = rules.map((rule) => rule.cssText).join("\n")

  popup.document.title = "Popup"
  popup.document.head.append(style)
  return popup.document
}
