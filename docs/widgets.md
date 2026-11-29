# Widgets, kinds, and instances

Widgets are independently placeable desktop tools that expose Hearthspace's
shell capabilities. A clock, sound control, notifications button, app dock,
or launcher lets you keep a useful capability beside your work.

This is the agreed model for future widget work in this playground, based on
the Linux project's [Widgets, canvas, and frame](https://github.com/crutchcorn/hearthspace/blob/main/docs/WIDGETS.md)
description. The current browser experiment implements placement for a fixed
set of controls. Adding independent copies and retiring their identities are
still future work; adopting this model doesn't change the running interface.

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

In the agreed model, right-clicking empty canvas and choosing **Add Widget…**
opens canvas search filtered to widget add actions. Ordinary search includes
those actions alongside other results. The filter is search-session state;
the editable query contains only what the user types. Each activation adds a
new copy at the search's original canvas location, even if that kind already
exists elsewhere. The empty-canvas route remains available after all widgets
have been removed.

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
- **One identity per built-in control:** the fixed list uses identifiers such
  as `clock`, `volume`, `tools`, and `apps`. It cannot create two independent
  clocks, and it has no Add Widget picker or standalone App launcher widget.
  Brightness and Application tray aren't currently available as widgets.
- **Hide and restore:** removing a control hides its existing identity. Search
  restores that same control on the canvas. Canvas tools also have a hiding
  safeguard and Settings recovery. Retirement and adding a fresh copy will
  replace this lifecycle when instance support is implemented.
- **Saved layout:** the browser scene saves placement, group membership, detail
  choices, and the clock's date format. Options currently use fixed target keys
  such as `widget:clock`; they aren't yet keyed by independent instance IDs.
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

- [`frame-layout.ts`](../src/views/desktop/utils/frame-layout.ts): the fixed
  control list, target keys, placement, groups, and hidden-control policy.
- [`scene.ts`](../src/views/desktop/utils/scene.ts) and
  [`scene-storage.ts`](../src/views/desktop/services/scene-storage.ts): canonical
  scene state, projection, and validation of saved layouts.
- [`use-object-layout.ts`](../src/views/desktop/hooks/use-object-layout.ts):
  layout editing, movement, grouping, removal, and recovery.
- [`layout-item-options.ts`](../src/views/desktop/utils/layout-item-options.ts):
  the current fixed-target presentation preferences.
- [`use-desktop.ts`](../src/views/desktop/hooks/use-desktop.ts): search entries,
  activation, shared control state, and popup coordination.
- [`frame-shell.tsx`](../src/views/desktop/components/frame-shell.tsx) and
  [`placed-widget.tsx`](../src/views/desktop/components/placed-widget.tsx):
  presentation of the existing controls in their chosen locations.
