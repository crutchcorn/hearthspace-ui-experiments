import { FRAME_WIDGETS } from '../constants/widget-catalog.ts'
import type { WidgetInstance, WidgetKind } from '../types/widgets.ts'
import type { FrameLayout } from './frame-layout.ts'

export function getWidgetInstances(layout: FrameLayout): WidgetInstance[] {
  return layout.widgets ?? FRAME_WIDGETS.map(({ id }) => ({ id, kind: id }))
}

export function getWidgetKind(layout: FrameLayout, id: string) {
  return getWidgetInstances(layout).find((widget) => widget.id === id)?.kind
}

export function getWidgetDefinition(layout: FrameLayout, id: string) {
  const kind = getWidgetKind(layout, id)
  return FRAME_WIDGETS.find((widget) => widget.id === kind)
}

export function readWidgetInstances(values: unknown[]): WidgetInstance[] {
  const widgets: WidgetInstance[] = []
  const ids = new Set<string>()
  for (const value of values) {
    if (!value || typeof value !== 'object') continue
    if (!('id' in value) || !('kind' in value)) continue
    if (
      typeof value.id !== 'string' ||
      !/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,127}$/.test(value.id)
    )
      continue
    if (ids.has(value.id) || ['constructor', 'prototype'].includes(value.id))
      continue
    const definition = FRAME_WIDGETS.find(({ id }) => id === value.kind)
    if (!definition) continue
    ids.add(value.id)
    widgets.push({ id: value.id, kind: definition.id })
  }
  return widgets
}

type CanvasWidgetPosition = { x: number; y: number }

export function addWidgetInstance(
  layout: FrameLayout,
  instance: WidgetInstance,
  position: CanvasWidgetPosition,
): FrameLayout {
  const instances = getWidgetInstances(layout)
  if (instances.some(({ id }) => id === instance.id)) return layout
  return {
    ...layout,
    widgets: [...instances, instance],
    placements: {
      ...layout.placements,
      [`widget:${instance.id}`]: { surface: 'canvas', ...position },
    },
  }
}

export function widgetAddId(kind: WidgetKind) {
  return `add:${kind}`
}

export function getWidgetAddKind(id: string) {
  return FRAME_WIDGETS.find((widget) => widgetAddId(widget.id) === id)?.id
}
