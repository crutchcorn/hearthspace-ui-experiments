import type { FRAME_WIDGETS } from '../constants/widget-catalog'

export type WidgetKind = (typeof FRAME_WIDGETS)[number]['id']

export interface WidgetInstance {
  id: string
  kind: WidgetKind
}
