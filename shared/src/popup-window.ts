/** Opens an empty window with the page's styles, and returns its document */
export function openPopupWindow() {
  const popup = window.open("", "", "popup,width=600,height=500")
  if (!popup) return null
  popup.document.title = "Popup"
  document.querySelectorAll("style, link[rel=stylesheet]").forEach((el) => {
    popup.document.head.append(el.cloneNode(true))
  })
  return popup.document
}
