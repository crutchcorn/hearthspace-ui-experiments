import CanvasContextMenu from './components/canvas-context-menu'
import DesktopUI from './desktop.ui'
import AppLauncher from './components/app-launcher'
import CanvasOverview from './components/canvas-overview'
import CanvasSearch from './components/canvas-search'
import CanvasTools from './components/canvas-tools'
import ClockLayoutControls from './components/clock-layout-controls'
import DesktopCanvas from './components/desktop-canvas'
import DesktopItems from './components/desktop-items'
import DesktopWindow from './components/desktop-window'
import DrawingActions from './components/drawing-actions'
import FrameGuides from './components/frame-guides'
import FramePreviewSlot from './components/frame-preview-slot'
import FrameShell from './components/frame-shell'
import GatherWindows from './components/gather-windows'
import HandwritingPad from './components/handwriting-pad'
import LayoutConfirm from './components/layout-confirm'
import LayoutEditor from './components/layout-editor'
import LayoutItemControls from './components/layout-item-controls'
import LauncherDock from './components/launcher-dock'
import LockScreen from './components/lock-screen'
import NotificationInbox from './components/notification-inbox'
import SystemBar from './components/system-bar'
import WindowContent from './components/window-content'
import WindowSwitcher from './components/window-switcher'
import { useDesktop } from './hooks/use-desktop'
import { useHandwriting } from './hooks/use-handwriting'

function Handwriting({
  query,
  onText,
}: {
  query: string
  onText: (text: string) => void
}) {
  return <HandwritingPad {...useHandwriting(query, onText)} />
}

export default function DesktopView() {
  const {
    surface,
    canvas,
    windows,
    windowContent,
    layoutEditor,
    toolsRemovalWarning,
    pinnedClose,
    drawingActions,
    gathering,
    frame,
    frameItem,
    notifications,
    canvasTools,
    dock,
    systemWidgets,
    widgetInstances,
    panelAnchorId,
    toolMenuAnchor,
    getWidgetOptions,
    getWidgetExpanded,
    onWidgetPanel,
    onWidgetToolMenu,
    contextMenu,
    launcher,
    overview,
    switcher,
    search,
    lockScreen,
  } = useDesktop()
  const widgetElements = widgetInstances.map(({ id, kind }) => {
    const anchored = panelAnchorId === id
    const expanded = getWidgetExpanded(id)
    if (kind === 'notifications')
      return [
        id,
        <NotificationInbox
          key={id}
          {...notifications}
          expanded={expanded}
          open={anchored && notifications.open}
          previewVisible={
            notifications.previewVisible &&
            widgetInstances.find((widget) => widget.kind === 'notifications')
              ?.id === id
          }
          onToggle={() =>
            onWidgetPanel(
              id,
              anchored && notifications.open ? null : { kind: 'notifications' },
            )
          }
          onClose={() => onWidgetPanel(id, null)}
        />,
      ]
    if (kind === 'tools')
      return [
        id,
        <CanvasTools
          key={id}
          {...canvasTools}
          openRequest={toolMenuAnchor === id ? canvasTools.openRequest : 0}
          menusAllowed={canvasTools.menusAllowed && toolMenuAnchor === id}
          onOpenToolMenu={() => onWidgetToolMenu(id)}
          mapOpen={anchored && canvasTools.mapOpen}
          onToggleMap={() =>
            onWidgetPanel(
              id,
              anchored && canvasTools.mapOpen ? null : { kind: 'overview' },
            )
          }
        />,
      ]
    if (kind === 'apps')
      return [
        id,
        <LauncherDock
          key={id}
          {...dock}
          triggerRef={
            widgetInstances.find((widget) => widget.kind === 'apps')?.id === id
              ? dock.triggerRef
              : null
          }
          open={anchored && dock.open}
          selectedAppId={anchored ? dock.selectedAppId : null}
          onToggle={() =>
            onWidgetPanel(
              id,
              anchored && dock.open ? null : { kind: 'launcher', mode: 'apps' },
            )
          }
          onSelectApp={(appId) =>
            onWidgetPanel(id, appId ? { kind: 'dock', appId } : null)
          }
        />,
      ]
    const props = systemWidgets.find((widget) => widget.id === kind)!
    return [
      id,
      <SystemBar
        key={id}
        {...props}
        expanded={expanded}
        clockDateFormat={getWidgetOptions(id).dateFormat}
        openPanel={anchored ? props.openPanel : null}
        onPanelChange={(panel) =>
          onWidgetPanel(id, panel ? { kind: 'system', panel } : null)
        }
      />,
    ]
  })
  const widgets = Object.fromEntries(widgetElements)
  const layoutControls = (
    <>
      {layoutEditor && (
        <>
          <FrameGuides {...layoutEditor.guide} layer="outline" />
          <LayoutEditor {...layoutEditor.editor}>
            <LayoutItemControls
              target={layoutEditor.editor.target}
              controls={{
                ...(layoutEditor.clockTargetKey
                  ? {
                      [layoutEditor.clockTargetKey]: (
                        <ClockLayoutControls {...layoutEditor.clock} />
                      ),
                    }
                  : {}),
              }}
            />
          </LayoutEditor>
        </>
      )}
      {toolsRemovalWarning && (
        <LayoutConfirm
          title="Keep a way back to your canvas"
          confirmLabel="Open settings"
          {...toolsRemovalWarning}
        >
          Canvas tools can be removed after you enable “Make canvas tools
          hide-able” in Settings. You can find them again with / or Ctrl+K
          search, or restore them from Settings.
        </LayoutConfirm>
      )}
      {pinnedClose && (
        <LayoutConfirm
          title="Close and remove from pinned?"
          confirmLabel="Close and remove"
          destructive
          {...pinnedClose}
        >
          This closes the window and removes it from the frame.
        </LayoutConfirm>
      )}
    </>
  )
  return (
    <DesktopUI {...surface} layoutControls={layoutControls}>
      <DesktopCanvas {...canvas}>
        {windows.map(({ id, frame, settingsNavigation }) => (
          <DesktopWindow key={id} {...frame}>
            <WindowContent
              item={frame.item}
              settingsNavigation={settingsNavigation}
              {...windowContent}
            />
          </DesktopWindow>
        ))}
      </DesktopCanvas>
      {drawingActions && (
        <DrawingActions key={drawingActions.drawing.id} {...drawingActions} />
      )}
      {gathering && <GatherWindows key={gathering.key} {...gathering.props} />}
      <FrameShell
        {...frame}
        widgets={widgets}
        renderItem={(target, edge) => {
          const item = frameItem(target, edge)
          if (!item) return null
          return item.kind === 'item' ? (
            <DesktopItems {...item.props} />
          ) : (
            <FramePreviewSlot {...item.props} />
          )
        }}
      />
      {launcher && <AppLauncher {...launcher} />}
      {overview && <CanvasOverview {...overview} />}
      {switcher && <WindowSwitcher {...switcher} />}
      {search && (
        <CanvasSearch
          key={search.sessionId}
          Handwriting={Handwriting}
          {...search.props}
        />
      )}
      {contextMenu && <CanvasContextMenu {...contextMenu} />}
      {lockScreen && <LockScreen {...lockScreen} />}
    </DesktopUI>
  )
}
