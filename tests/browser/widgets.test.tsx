import { cleanup } from 'vitest-browser-react'
import { expect, test } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { renderDesktop } from './desktop'
import { SCENE_STORAGE_KEY } from '../../src/views/desktop/services/scene-storage'
import { createScene } from '../../src/views/desktop/utils/scene'
import { createWorkspace } from '../../src/views/desktop/utils/desktop'

const searchName =
  'Search apps, windows, files, folders, drawings, tools, and widgets'

async function addWidget(name: string, x = 700, y = 160) {
  // Empty canvas has no named control; target its viewport for a native right click.
  const canvas = document.querySelector<HTMLElement>('[data-canvas-viewport]')!
  await page
    .elementLocator(canvas)
    .click({ button: 'right', position: { x, y } })
  await page.getByRole('menuitem', { name: 'Add Widget…', exact: true }).click()
  await page.getByRole('searchbox', { name: searchName }).fill(name)
  await userEvent.keyboard('{Enter}')
}

test('the canvas context menu opens a persistent widgets-only scope and cancel preserves the tool', async () => {
  await renderDesktop()
  await userEvent.keyboard('h')
  const canvas = document.querySelector<HTMLElement>('[data-canvas-viewport]')!
  await page
    .elementLocator(canvas)
    .click({ button: 'right', position: { x: 700, y: 160 } })
  const add = page.getByRole('menuitem', { name: 'Add Widget…' })
  await expect.element(add).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  const search = page.getByRole('searchbox', { name: searchName })
  await expect.element(search).toHaveValue('')
  await search.fill('nothing matches this widget')
  await expect.element(page.getByRole('status')).toHaveTextContent('No matches')
  await search.fill('')
  await expect
    .element(page.getByRole('button', { name: /^Add Clock/ }))
    .toBeVisible()
  await expect
    .poll(() => page.getByRole('button', { name: /^Add / }).elements().length)
    .toBe(9)
  await userEvent.keyboard('{Escape}')
  await expect
    .element(
      page.getByRole('button', { name: 'Pan canvas, choose canvas tool' }),
    )
    .toHaveAttribute('aria-pressed', 'true')
  await userEvent.keyboard('{Control>}k{/Control}')
  await search.fill('Projects')
  await expect
    .element(page.getByRole('button', { name: 'Projects', exact: true }))
    .toBeVisible()
})

test('new clocks keep independent popovers and preferences through removal and reload', async () => {
  await renderDesktop()
  await addWidget('Clock')
  await addWidget('Clock', 700, 260)
  const clocks = page.getByRole('button', {
    name: 'Date and time',
    exact: true,
  })
  await expect.poll(() => clocks.elements().length).toBe(3)
  const first = clocks.nth(0)
  const second = clocks.nth(1)
  const starter = clocks.nth(2)
  await first.click()
  await expect.element(first).toHaveAttribute('aria-expanded', 'true')
  await expect.element(second).toHaveAttribute('aria-expanded', 'false')
  await expect.element(starter).toHaveAttribute('aria-expanded', 'false')
  await second.click()
  await expect.element(first).toHaveAttribute('aria-expanded', 'false')
  await expect.element(second).toHaveAttribute('aria-expanded', 'true')
  await userEvent.keyboard('{Escape}')
  await first.click({ button: 'right' })
  await page.getByRole('menuitem', { name: 'Change layout…' }).click()
  await page.getByRole('radio', { name: /^Long date/ }).click()
  await page.getByRole('button', { name: 'Done changing layout' }).click()
  await expect
    .poll(() => first.element().textContent)
    .toContain(new Date().getFullYear().toString())
  expect(second.element().textContent).not.toContain(
    new Date().getFullYear().toString(),
  )
  await second.click({ button: 'right' })
  await page.getByRole('menuitem', { name: 'Remove Widget' }).click()
  await expect.poll(() => clocks.elements().length).toBe(2)
  await expect
    .poll(
      () =>
        JSON.parse(localStorage.getItem(SCENE_STORAGE_KEY) ?? '{}').layout
          ?.widgets?.length,
    )
    .toBe(10)
  await cleanup()
  const root = document.createElement('div')
  root.id = 'root'
  document.body.append(root)
  await renderDesktop()
  await expect.poll(() => clocks.elements().length).toBe(2)
  await expect
    .poll(() => clocks.nth(0).element().textContent)
    .toContain(new Date().getFullYear().toString())
  await addWidget('Clock', 700, 260)
  await expect.poll(() => clocks.elements().length).toBe(3)
  expect(clocks.nth(1).element().textContent).not.toContain(
    new Date().getFullYear().toString(),
  )
})

test('two sound widgets operate the same audio state while opening only their own panel', async () => {
  await renderDesktop()
  await addWidget('Sound')
  const sound = page.getByRole('button', {
    name: 'Sound settings',
    exact: true,
  })
  await expect.poll(() => sound.elements().length).toBe(2)
  await sound.nth(0).click()
  const slider = page.getByRole('slider', { name: 'Sound', exact: true })
  ;(slider.element() as HTMLInputElement).focus()
  await userEvent.keyboard('{Home}{ArrowRight}{ArrowRight}{ArrowRight}')
  await expect.element(sound.nth(0)).toHaveAttribute('aria-expanded', 'true')
  await expect.element(sound.nth(1)).toHaveAttribute('aria-expanded', 'false')
  await sound.nth(1).click()
  await expect.element(slider).toHaveValue('3')
  await expect.element(sound.nth(0)).toHaveAttribute('aria-expanded', 'false')
  await expect.element(sound.nth(1)).toHaveAttribute('aria-expanded', 'true')
})

test('an added clock can move onto and off the frame while preserving both copies', async () => {
  await renderDesktop()
  await addWidget('Clock')
  const clocks = page.getByRole('button', {
    name: 'Date and time',
    exact: true,
  })
  await clocks.nth(0).click({ button: 'right' })
  await page.getByRole('menuitem', { name: 'Change layout…' }).click()
  const frame = page.getByRole('button', { name: 'Frame', exact: true })
  const canvas = page.getByRole('button', { name: 'Canvas', exact: true })
  await canvas.click()
  await expect.element(canvas).toHaveAttribute('aria-pressed', 'true')
  await frame.click()
  await expect.element(frame).toHaveAttribute('aria-pressed', 'true')
  await canvas.click()
  await expect.element(canvas).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Done changing layout' }).click()
  await expect.poll(() => clocks.elements().length).toBe(2)
})

test('an added dock opens the app catalog after the starter dock is removed', async () => {
  await renderDesktop()
  await addWidget('Apps', 450, 180)
  const triggers = page.getByRole('button', {
    name: 'Open app launcher',
    exact: true,
  })
  await expect.poll(() => triggers.elements().length).toBe(2)
  await triggers.nth(0).click()
  await expect.element(triggers.nth(0)).toHaveAttribute('aria-expanded', 'true')
  await expect
    .element(triggers.nth(1))
    .toHaveAttribute('aria-expanded', 'false')
  await userEvent.keyboard('{Escape}')
  await expect.element(triggers.nth(0)).toHaveFocus()
  await triggers.nth(1).click({ button: 'right' })
  await page.getByRole('menuitem', { name: 'Remove Widget' }).click()
  await expect.poll(() => triggers.elements().length).toBe(1)
  await triggers.click()
  await expect.element(triggers).toHaveAttribute('aria-expanded', 'true')
  const launcher = page.getByRole('region', {
    name: 'App launcher',
    exact: true,
  })
  await launcher
    .getByRole('searchbox', { name: 'Search apps', exact: true })
    .fill('Settings')
  await launcher.getByRole('button', { name: 'Settings', exact: true }).click()
  await expect
    .element(page.getByRole('heading', { name: 'Appearance', exact: true }))
    .toBeVisible()
})

test('canvas tool copies share the selected tool and keep menus scoped to their trigger', async () => {
  await renderDesktop()
  await addWidget('Canvas tools', 500, 160)
  const tools = page.getByRole('button', {
    name: 'Select desktop items, choose canvas tool',
    exact: true,
  })
  await expect.poll(() => tools.elements().length).toBe(2)
  await tools.nth(0).click()
  await expect.element(tools.nth(0)).toHaveAttribute('aria-expanded', 'true')
  await expect.element(tools.nth(1)).toHaveAttribute('aria-expanded', 'false')
  await page
    .getByRole('menuitemradio', { name: 'Pan canvas H', exact: true })
    .click()
  const pan = page.getByRole('button', {
    name: 'Pan canvas, choose canvas tool',
    exact: true,
  })
  await expect.element(pan.nth(0)).toHaveAttribute('aria-pressed', 'true')
  await expect.element(pan.nth(1)).toHaveAttribute('aria-pressed', 'true')
  await pan.nth(0).click({ button: 'right' })
  await page.getByRole('menuitem', { name: 'Remove Widget' }).click()
  await expect.poll(() => pan.elements().length).toBe(1)
})

test('an empty saved widget collection stays empty and recovers through the keyboard canvas menu', async () => {
  const scene = createScene(createWorkspace(), {
    widgets: [],
    placements: {},
    groups: {},
    allowHideTools: false,
  })
  localStorage.setItem(SCENE_STORAGE_KEY, JSON.stringify(scene))
  await renderDesktop()
  await expect
    .element(page.getByRole('button', { name: 'Date and time', exact: true }))
    .not.toBeInTheDocument()
  const canvas = document.querySelector<HTMLElement>('[data-canvas-viewport]')!
  canvas.focus()
  await expect.element(page.elementLocator(canvas)).toHaveFocus()
  await userEvent.keyboard('{Shift>}{F10}{/Shift}')
  await page.getByRole('menuitem', { name: 'Add Widget…' }).click()
  await page.getByRole('searchbox', { name: searchName }).fill('Clock')
  await userEvent.keyboard('{Enter}')
  await expect
    .poll(
      () =>
        page
          .getByRole('button', { name: 'Date and time', exact: true })
          .elements().length,
    )
    .toBe(1)
})

test('the canvas menu stays inside a narrow screen and adds widgets from its picker', async () => {
  await page.viewport(390, 844)
  try {
    await renderDesktop()
    const canvas = document.querySelector<HTMLElement>(
      '[data-canvas-viewport]',
    )!
    await page
      .elementLocator(canvas)
      .click({ button: 'right', position: { x: 380, y: 760 } })
    const menu = page.getByRole('menu', { name: 'Canvas', exact: true })
    await expect.element(menu).toBeVisible()
    const bounds = menu.element().getBoundingClientRect()
    expect(bounds.left).toBeGreaterThanOrEqual(0)
    expect(bounds.right).toBeLessThanOrEqual(390)
    expect(bounds.bottom).toBeLessThanOrEqual(844)
    await menu.getByRole('menuitem', { name: 'Add Widget…' }).click()
    await page.getByRole('searchbox', { name: searchName }).fill('Clock')
    await userEvent.keyboard('{Enter}')
    await expect
      .poll(
        () =>
          page
            .getByRole('button', { name: 'Date and time', exact: true })
            .elements().length,
      )
      .toBe(2)
    const added = page
      .getByRole('button', { name: 'Date and time', exact: true })
      .nth(0)
    await expect.element(added).toBeVisible()
    await expect
      .poll(() => added.element().getBoundingClientRect().right)
      .toBeLessThanOrEqual(390)
    await expect
      .poll(() => added.element().getBoundingClientRect().bottom)
      .toBeLessThanOrEqual(844 - 78)
  } finally {
    await page.viewport(1280, 900)
  }
})
