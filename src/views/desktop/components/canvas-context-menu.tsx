import { useEffect, useLayoutEffect, useRef } from 'react'
import { FrameLayout, Plus, Trash2 } from '../../../components/icons'
import styles from './canvas-context-menu.module.css'

interface CanvasContextMenuProps {
  position: { x: number; y: number }
  widgetTitle?: string
  onAdd: () => void
  onLayout: () => void
  onRemove: () => void
  onClose: () => void
}

export default function CanvasContextMenu({
  position,
  widgetTitle,
  onAdd,
  onLayout,
  onRemove,
  onClose,
}: CanvasContextMenuProps) {
  const menu = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    menu.current?.querySelector('button')?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !menu.current?.contains(event.target))
        onClose()
    }
    window.addEventListener('pointerdown', dismiss, true)
    window.addEventListener('resize', onClose)
    return () => {
      window.removeEventListener('pointerdown', dismiss, true)
      window.removeEventListener('resize', onClose)
    }
  }, [onClose])

  return (
    <div
      ref={menu}
      role="menu"
      aria-label={widgetTitle ? `${widgetTitle} widget` : 'Canvas'}
      className={styles.menu}
      data-layout-editor
      data-shell-controls
      style={{
        left: Math.max(8, Math.min(position.x, window.innerWidth - 216)),
        top: Math.max(
          8,
          Math.min(position.y, window.innerHeight - (widgetTitle ? 152 : 104)),
        ),
      }}
      onContextMenu={(event) => event.preventDefault()}
      onPointerDown={(event) => event.stopPropagation()}
      onKeyDown={(event) => {
        event.stopPropagation()
        if (event.key === 'Escape' || event.key === 'Tab') {
          event.preventDefault()
          onClose()
          return
        }
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
        event.preventDefault()
        const options = Array.from(
          menu.current?.querySelectorAll('button') ?? [],
        )
        const current = options.indexOf(
          document.activeElement as HTMLButtonElement,
        )
        const next =
          event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? options.length - 1
              : (current +
                  (event.key === 'ArrowDown' ? 1 : -1) +
                  options.length) %
                options.length
        options[next]?.focus()
      }}
    >
      <button type="button" role="menuitem" onClick={onAdd}>
        <Plus size={18} aria-hidden="true" />
        Add Widget…
      </button>
      <button type="button" role="menuitem" onClick={onLayout}>
        <FrameLayout size={18} aria-hidden="true" />
        Change layout…
      </button>
      {widgetTitle && (
        <button type="button" role="menuitem" onClick={onRemove}>
          <Trash2 size={18} aria-hidden="true" />
          Remove Widget
        </button>
      )}
    </div>
  )
}
