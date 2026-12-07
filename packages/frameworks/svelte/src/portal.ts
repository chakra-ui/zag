export interface PortalActionProps {
  disabled?: boolean | undefined
  container?: HTMLElement | undefined
  getRootNode?: (() => ShadowRoot | Document | Node) | undefined
}

export function portal(node: HTMLElement, props: PortalActionProps = {}) {
  function update(props: PortalActionProps = {}) {
    const { container, disabled, getRootNode } = props
    if (disabled) return
    const doc = getRootNode?.().ownerDocument ?? document
    const mountNode = container ?? doc.body
    // Re-appending moves the node, which blurs any focused element inside it
    if (node.parentNode === mountNode) return
    mountNode.appendChild(node)
  }

  update(props)

  return {
    destroy: () => node.remove(),
    update,
  }
}
