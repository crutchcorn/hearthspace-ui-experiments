# Widgets, kinds, and instances

Widgets are independently placeable desktop tools that expose Hearthspace's
shell capabilities. A clock, sound control, notifications button, app dock,
or launcher lets you keep a useful capability beside your work.

This is the agreed model for future widget work in this playground, based on
the Linux project's [Widgets, canvas, and frame](https://github.com/crutchcorn/hearthspace/blob/main/docs/WIDGETS.md)
description. The browser experiment supports independent copies of its nine built-in
widget kinds, with canvas placement, removal, and saved per-copy preferences.
The limits below distinguish that implementation from the broader Linux model.

## Tools beside the work

Think of the canvas as a desk: files are papers, application windows are work
in progress, and widgets are useful tools placed beside that work. The frame
is the desk's rim. Attaching a tool to the rim keeps it within reach while
moving around the canvas. The tool keeps its identity and purpose wherever
you place it.

The [canvas and frame](canvas-and-frame.md) share placement rules across several
object types. Files, shortcuts, application windows, and drawings retain their
own identities and behavior; sharing a placement system doesn't make them
widgets. The agreed model keeps installed apps in the app catalog, launcher,
search, and favorites. Actual files and explicitly placed shortcuts remain
desktop items.

## Terminology

| Term                | Meaning                                                                                                                                                           |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Widget kind**     | A capability available to add, such as Clock, Sound, or Notifications.                                                                                            |
| **Widget instance** | One particular placed copy of a kind, with its own stable identity and presentation preferences.                                                                  |
| **Widget catalog**  | The available kinds, independently of which instances exist or have data to display.                                                                              |
| **Placement**       | Where an instance lives. Canvas placement moves and zooms with the canvas; frame placement stays attached to a screen edge. Background is the lower canvas layer. |
| **Group**           | An ordered arrangement of objects that can move together. Grouping preserves each member's identity and action.                                                   |

Use **widget** for the desktop tool in product discussions. Use **kind** when
discussing which capability can be added and **instance** when referring to a
particular copy. A kind's name or catalog entry is not an instance ID.

The Linux catalog includes Notifications, Clock, Wi-Fi, Sound, Brightness,
Battery, Application tray, Power, Canvas tools, App dock, and App launcher.
The playground also has a Bluetooth control. These examples describe
capabilities, not a requirement to implement every kind in one milestone.

A system-control group can contain separate Clock, Wi-Fi, Sound, and Battery
widgets. **Application tray** names the capability that hosts applications'
status icons and menus; **system tray** can describe the surrounding group of
system controls. Keep those meanings distinct. Canvas tools and App dock are
themselves composite widgets, with several controls inside one placed instance.
An App launcher widget can open the app catalog independently of a dock.

## Add, move, and remove

Right-clicking empty canvas and choosing **Add Widget…**
opens canvas search filtered to widget add actions. Ordinary search includes
those actions alongside other results. The filter is search-session state;
the editable query contains only what the user types. Each activation adds a
new copy at the search's original canvas location, even if that kind already
exists elsewhere. Its first measured size fits it within the visible canvas's
normal shell clearance near an edge; later moves keep the position you choose.
The empty-canvas route remains available after all widgets
have been removed. **Menu** or **Shift+F10** opens the context menu from the
keyboard on the canvas.

Search for a kind, such as Clock, then click **Add Clock** or choose its result
with Up/Down and Enter. Closing the picker or adding a copy returns to the
previous canvas tool. Opening it from Change layout exits to desktop selection.
Clearing the query keeps the widgets-only scope; ordinary search starts with
the full scope again.

Right-click a placed widget for **Change layout…** or **Remove Widget**.
The layout editor also offers Remove. Frame-attached Canvas tools retain the
**Make canvas tools hide-able** safeguard in Settings; canvas copies can be
removed directly. Settings can restore a surviving Canvas tools copy or add a
fresh one when none remain.

**Change layout** moves an existing instance between canvas layers and the
frame, or places it in a group. Moving or grouping preserves its identity,
preferences, and function. The four default corners are a starting arrangement
of widget instances, subject to the same placement rules as added copies.

Removing a widget retires that instance without disabling its underlying
service, closing an app, or deleting a file. Adding the same kind later creates
a new instance. Removed copies stay removed across reloads; startup must not
recreate them just because they belonged to the default arrangement. Old input
or popup work must not activate a replacement copy after removal.

Removal follows the object's meaning. A widget is retired; removing a file's
or window's frame attachment returns that personal work to the canvas. File
deletion and application closing remain separate actions.

## Independent copies, shared state

You could keep one clock on the frame and add another beside a project on the
canvas. Each can have its own date format and position. Moving or removing the
project clock leaves the frame clock alone. Both read the same time source.

The same distinction applies to other widgets. Two sound controls operate the
same system audio, and two docks observe the same running applications.
Per-copy presentation preferences belong to the instance; device state,
notifications, app discovery, and the selected canvas tool remain shared.
Opening a popover highlights and anchors to the instance that opened it.

Save each instance's identity, kind, placement, group membership, and
presentation preferences. Keep identity independent of temporary popovers,
animations, rendering surfaces, and the screen where it is placed. Moving an
instance between screens preserves it, and reconnecting a known screen
restores its saved arrangement. An explicitly added widget with no service
data remains available to move or remove, showing an unavailable or empty
state as appropriate.

Layout owns placement and grouping; shared services own the underlying state.
Additional copies must not create competing service owners. In the Linux
project, placement and input isolation belong to the compositor, while the
shell renders controls and menus. The browser playground simulates that
desktop behavior with React state and browser persistence.

## What the playground supports today

- **Placement and grouping:** Change layout moves Notifications, Clock, Wi-Fi,
  Bluetooth, Sound, Battery, Power, Canvas tools, and Apps between canvas layers
  and frame groups. Apps currently combines the dock and launcher trigger.
- **Independent instances:** every add action creates a fresh UUID-based ID.
  Starter copies retain their legacy IDs, such as `clock` and `apps`, so saved
  layouts keep their placements. Copies of the same kind can move, group, and
  open popovers independently while sharing underlying state.
- **Retirement:** Remove deletes that instance, its placement, and presentation
  preferences. Adding the kind again creates a new copy. A saved empty
  collection stays empty. Earlier saves with hidden controls preserve those
  hidden placements; their old search results can still restore them.
- **Saved layout:** the existing browser scene stores the instance collection,
  placements, group membership, detail choices, and each clock's date format.
  Preferences use `widget:<instance-id>` keys. Legacy saves without an instance
  collection use the starter identities until the collection is edited.
- **Available kinds:** the picker offers the nine controls listed above. Apps
  combines the dock and launcher trigger. A standalone App launcher, Brightness,
  and Application tray remain unimplemented.
- **Existing app shortcuts:** every catalog app still has a permanent desktop
  shortcut. That earlier experiment remains current behavior until a separate
  change adopts the catalog and explicit-shortcut distinction above.
- **Simulation limits:** device controls, notifications, applications, and
  display settings are browser previews. The canvas currently pans at a fixed
  zoom, and display settings don't provide real multi-output widget placement
  or reconnect restoration.

See [Change layout](frame-layout.md), [canvas search](canvas-search.md),
[desktop items](desktop-items.md), [system controls](system-controls.md), and
[saved scene behavior](spatial-playground.md#saved-state) for current usage.

## Relevant source files

- [`widget-catalog.ts`](../src/views/desktop/constants/widget-catalog.ts) and
  [`widget-instances.ts`](../src/views/desktop/utils/widget-instances.ts): kinds,
  instance identities, validation, and canvas creation.
- [`canvas-context-menu.tsx`](../src/views/desktop/components/canvas-context-menu.tsx):
  canvas/widget menu presentation and keyboard navigation.
- [`frame-layout.ts`](../src/views/desktop/utils/frame-layout.ts): the fixed
  target keys, placement, grouping, retirement, and legacy hidden-control policy.
- [`scene.ts`](../src/views/desktop/utils/scene.ts) and
  [`scene-storage.ts`](../src/views/desktop/services/scene-storage.ts): canonical
  scene state, projection, and validation of saved layouts.
- [`use-object-layout.ts`](../src/views/desktop/hooks/use-object-layout.ts):
  layout editing, movement, grouping, removal, and recovery.
- [`layout-item-options.ts`](../src/views/desktop/utils/layout-item-options.ts):
  validated clock preferences keyed by instance identity.
- [`use-desktop.ts`](../src/views/desktop/hooks/use-desktop.ts): search entries,
  activation, shared control state, and popup coordination.
- [`frame-shell.tsx`](../src/views/desktop/components/frame-shell.tsx) and
  [`placed-widget.tsx`](../src/views/desktop/components/placed-widget.tsx):
  presentation of the existing controls in their chosen locations.

[Widget browser tests](../tests/browser/widgets.test.tsx) exercise the context
menu, scoped picker, independent clock preferences and popovers, shared sound
state, removal, reload, and empty-collection recovery.
[Instance tests](../tests/widget-instances.test.ts) cover saved identity,
grouping, final-copy removal, and invalid records.
