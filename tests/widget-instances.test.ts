import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createWorkspace } from '../src/views/desktop/utils/desktop.ts'
import {
  getPlacement,
  mergeFrameTargets,
  readFrameLayout,
  removeWidgetInstance,
  setObjectPlacement,
} from '../src/views/desktop/utils/frame-layout.ts'
import {
  addWidgetInstance,
  getWidgetInstances,
} from '../src/views/desktop/utils/widget-instances.ts'
import {
  getLayoutItemOptions,
  setLayoutItemOptions,
} from '../src/views/desktop/utils/layout-item-options.ts'
import {
  createScene,
  projectScene,
  updateSceneLayout,
} from '../src/views/desktop/utils/scene.ts'
import { readScene } from '../src/views/desktop/services/scene-storage.ts'

test('two copies retain distinct identities, preferences, and placement through grouping and reload', () => {
  let layout = readFrameLayout(undefined)
  layout = addWidgetInstance(
    layout,
    { id: 'clock-copy', kind: 'clock' },
    { x: 4000, y: 3000 },
  )
  layout = setLayoutItemOptions(layout, 'widget:clock-copy', {
    dateFormat: 'long',
  })
  layout = setObjectPlacement(
    layout,
    { kind: 'widget', id: 'clock-copy' },
    { surface: 'frame', edge: 'left', position: 0.5 },
  )
  layout = mergeFrameTargets(
    layout,
    { kind: 'widget', id: 'clock-copy' },
    { kind: 'widget', id: 'notifications' },
  )
  const loaded = readScene(createScene(createWorkspace(), layout))
  assert.equal(
    getWidgetInstances(loaded.layout).filter(
      (widget) => widget.kind === 'clock',
    ).length,
    2,
  )
  assert.deepEqual(getLayoutItemOptions(loaded.layout, 'widget:clock-copy'), {
    dateFormat: 'long',
  })
  assert.deepEqual(getLayoutItemOptions(loaded.layout, 'widget:clock'), {
    dateFormat: 'none',
  })
  assert.equal(
    getPlacement(loaded.layout, { kind: 'widget', id: 'clock-copy' }).surface,
    'frame',
  )
  const removed = removeWidgetInstance(loaded.layout, 'clock-copy')
  assert.equal(
    getWidgetInstances(removed).some((widget) => widget.id === 'clock-copy'),
    false,
  )
  assert.equal(removed.options?.['widget:clock-copy'], undefined)
  assert.equal(
    getWidgetInstances(removed).some((widget) => widget.id === 'clock'),
    true,
  )
})

test('retiring the final default copy saves an empty collection without recreating starters', () => {
  const workspace = createWorkspace()
  const view = { ...workspace.home, width: 1280, height: 900 }
  let scene = createScene(workspace, readFrameLayout(undefined))
  for (const widget of getWidgetInstances(scene.layout)) {
    scene = updateSceneLayout(
      scene,
      (layout) => removeWidgetInstance(layout, widget.id),
      view,
    )
  }
  const loaded = readScene(scene)
  assert.deepEqual(getWidgetInstances(loaded.layout), [])
  assert.deepEqual(projectScene(loaded, view).workspace.controls, [])
  assert.deepEqual(loaded.layout.groups, {})
  const added = updateSceneLayout(
    loaded,
    (layout) =>
      addWidgetInstance(
        layout,
        { id: 'new-clock', kind: 'clock' },
        { x: 4000, y: 3000 },
      ),
    view,
  )
  assert.deepEqual(getWidgetInstances(added.layout), [
    { id: 'new-clock', kind: 'clock' },
  ])
  assert.equal(added.workspace.note, workspace.note)
})

test('saved collections reject duplicate and unknown copies while retaining valid neighbors', () => {
  const layout = readFrameLayout({
    widgets: [
      { id: 'first', kind: 'clock' },
      { id: 'first', kind: 'wifi' },
      { id: 'unknown', kind: 'unsupported' },
      { id: '__proto__', kind: 'clock' },
      { id: 'constructor', kind: 'clock' },
      { id: 'second', kind: 'volume' },
    ],
    placements: {
      'widget:first': { surface: 'canvas', x: 100, y: 200 },
      'widget:unknown': { surface: 'canvas', x: 100, y: 200 },
    },
  })
  assert.deepEqual(getWidgetInstances(layout), [
    { id: 'first', kind: 'clock' },
    { id: 'second', kind: 'volume' },
  ])
  assert.equal(layout.placements['widget:unknown'], undefined)
  assert.equal(layout.placements['widget:first']?.surface, 'canvas')
})
