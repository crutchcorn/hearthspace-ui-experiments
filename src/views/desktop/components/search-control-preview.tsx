import type { ReactNode } from 'react'
import {
  BatteryFull,
  Bell,
  BellUnread,
  Bluetooth,
  BluetoothOff,
  Clock,
  AppsGrid,
  Pan,
  Cursor,
  Pencil,
  Power,
  Volume,
  VolumeMuted,
  Wifi,
  WifiOff,
} from '../../../components/icons'
import { CANVAS_TOOL_CATALOG } from '../constants/canvas-tool-catalog'
import type { CanvasTool, WindowSelectionShape } from '../types/desktop'
import type { NotificationsState } from '../types/notifications'
import type { SystemStatus } from '../types/system-status'
import { formatClock, type ClockDateFormat } from '../utils/clock-format'
import AppIcon from './app-icon'
import CanvasToolIcon from './canvas-tool-icon'
import { APP_CATALOG } from '../constants/launcher-apps'
import styles from './search-control-preview.module.css'

interface SearchControlPreviewProps {
  adding?: boolean
  widgetId?: string
  toolId?: string
  status: SystemStatus
  clockDateFormat: ClockDateFormat
  notifications: NotificationsState
  tool: CanvasTool
  selectionShape: WindowSelectionShape
  favoriteAppIds?: string[]
}

export default function SearchControlPreview({
  adding = false,
  widgetId,
  toolId,
  status,
  clockDateFormat,
  notifications,
  tool,
  selectionShape,
  favoriteAppIds = [],
}: SearchControlPreviewProps) {
  let title: string
  let icon: ReactNode
  let detail: ReactNode

  const canvasTool = CANVAS_TOOL_CATALOG.find((entry) => entry.id === toolId)
  if (canvasTool) {
    title = canvasTool.title
    icon = <CanvasToolIcon tool={canvasTool.id} size={26} />
    const selected =
      'mode' in canvasTool &&
      canvasTool.mode === tool &&
      (!('shape' in canvasTool) || canvasTool.shape === selectionShape)
    detail = selected ? 'Selected' : null
  } else {
    switch (widgetId) {
      case 'notifications': {
        title = 'Notifications'
        const Icon = notifications.unreadCount > 0 ? BellUnread : Bell
        icon = <Icon size={26} aria-hidden="true" />
        detail = notifications.unreadCount
          ? `${notifications.unreadCount} unread`
          : 'All clear'
        break
      }
      case 'wifi': {
        title = 'Wi-Fi'
        const Icon = status.wifiNetwork ? Wifi : WifiOff
        icon = <Icon size={26} aria-hidden="true" />
        detail = status.wifiLabel
        break
      }
      case 'bluetooth': {
        title = 'Bluetooth'
        const Icon = status.bluetoothEnabled ? Bluetooth : BluetoothOff
        icon = <Icon size={26} aria-hidden="true" />
        detail = status.bluetoothLabel
        break
      }
      case 'volume': {
        title = 'Sound'
        const Icon = status.volume > 0 ? Volume : VolumeMuted
        icon = <Icon size={26} aria-hidden="true" />
        detail = status.volume > 0 ? `${status.volume}%` : 'Muted'
        break
      }
      case 'battery':
        title = 'Battery'
        icon = <BatteryFull size={28} aria-hidden="true" />
        detail = `${status.batteryPercentage}%`
        break
      case 'power':
        title = 'Power'
        icon = <Power size={26} aria-hidden="true" />
        detail = null
        break
      case 'clock':
        title = 'Clock'
        icon = <Clock size={26} aria-hidden="true" />
        detail = formatClock(status.now, clockDateFormat)
        break
      case 'apps': {
        title = 'Apps'
        icon = <AppsGrid size={26} aria-hidden="true" />
        const apps = favoriteAppIds
          .map((id) => APP_CATALOG.find((app) => app.id === id))
          .filter((app) => app !== undefined)
          .slice(0, 4)
        detail = (
          <span className={styles.icons} aria-hidden="true">
            {(apps.length ? apps : APP_CATALOG.slice(0, 4)).map((app) => (
              <AppIcon key={app.id} appId={app.id} size={18} />
            ))}
          </span>
        )
        break
      }
      default:
        title = 'Canvas tools'
        icon = <Cursor size={26} aria-hidden="true" />
        detail = (
          <span className={styles.icons} aria-hidden="true">
            <Cursor size={16} data-active={tool === 'cursor'} />
            <Pan size={16} data-active={tool === 'pan'} />
            <Pencil size={16} data-active={tool === 'draw'} />
          </span>
        )
    }
  }

  return (
    <span className={styles.preview}>
      <span className={styles.icon}>{icon}</span>
      <span className={styles.content}>
        <span className={styles.title}>{adding ? `Add ${title}` : title}</span>
        {detail && <span className={styles.detail}>{detail}</span>}
      </span>
    </span>
  )
}
