import { CLOCK_DATE_FORMATS, type ClockDateFormat } from './clock-format.ts'
import type { FrameLayout } from './frame-layout.ts'

export type LayoutItemOptionsMap = Record<
  `widget:${string}`,
  { dateFormat: ClockDateFormat }
>

type LayoutOptionsKey = keyof LayoutItemOptionsMap

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

export function getLayoutItemOptions(
  layout: FrameLayout,
  key: LayoutOptionsKey,
): LayoutItemOptionsMap[LayoutOptionsKey] {
  return layout.options?.[key] ?? { dateFormat: 'none' }
}

export function setLayoutItemOptions(
  layout: FrameLayout,
  key: LayoutOptionsKey,
  options: LayoutItemOptionsMap[LayoutOptionsKey],
): FrameLayout {
  return { ...layout, options: { ...layout.options, [key]: { ...options } } }
}

export function readLayoutItemOptions(
  value: unknown,
  clockIds: string[] = ['clock'],
): Partial<LayoutItemOptionsMap> {
  const options: Partial<LayoutItemOptionsMap> = {}
  if (!record(value)) return options
  for (const id of clockIds) {
    const key: LayoutOptionsKey = `widget:${id}`
    if (!Object.hasOwn(value, key)) continue
    const saved = value[key]
    if (!record(saved)) continue
    const format = CLOCK_DATE_FORMATS.find(
      (entry) => entry.id === saved.dateFormat,
    )
    if (format) options[key] = { dateFormat: format.id }
  }
  return options
}
