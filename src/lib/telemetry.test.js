// the sender on its own: when it sends, and that no failure in it reaches the page. what the pages
// send, and that nothing personal is in it, is e2e/tests/telemetry.spec.js
import { it, expect, vi, beforeEach, afterEach } from 'vitest'
import { start, track, cacheResult } from './telemetry.js'

const good = 'InstrumentationKey=a-key;IngestionEndpoint=https://azure.example.test/;ApplicationId=x'
const sent = () => fetch.mock.calls.map(([url, { body }]) => ({ url, events: JSON.parse(body) }))

beforeEach(() => {
  vi.stubGlobal('localStorage', {})
  vi.stubGlobal('fetch', vi.fn(async () => new Response()))
})
afterEach(() => { start(); vi.unstubAllGlobals() })

it('sends an event to the ingestion endpoint in the connection string', () => {
  start(good)
  track('load', { source: 'blob' }, { ready: 12 })
  expect(sent()).toMatchObject([{
    url: 'https://azure.example.test/v2/track',
    events: [{ iKey: 'a-key', data: { baseType: 'EventData', baseData: { name: 'load', properties: { source: 'blob' }, measurements: { ready: 12 } } } }],
  }])
})

for (const bad of [undefined, '', 'nonsense', ';;==', 'InstrumentationKey=a-key', 'InstrumentationKey=a-key;IngestionEndpoint=not a url', 'IngestionEndpoint=https://azure.example.test/']) {
  it(`is off, and stores nothing, with the connection string ${JSON.stringify(bad)}`, () => {
    start(bad)
    track('route', { route: '/' })
    expect(cacheResult('billing', 'v1')).toBe('unknown')
    expect(fetch).not.toHaveBeenCalled()
    expect(localStorage).toEqual({})
  })
}

it('is off, and stores nothing, in the hidden frame that renews a sign-in', () => {
  vi.stubGlobal('top', {})
  start(good)
  track('route', { route: '/' })
  expect(fetch).not.toHaveBeenCalled()
  expect(localStorage).toEqual({})
})

it('keeps one browser id, and starts a new session each time', () => {
  for (const _ of [1, 2]) { start(good); track('route') }
  const [first, second] = sent().map(({ events: [{ tags }] }) => tags)
  expect(second['ai.user.id']).toBe(first['ai.user.id'])
  expect(second['ai.session.id']).not.toBe(first['ai.session.id'])
})

it('still sends when localStorage is denied, with an id that lasts one page', () => {
  vi.stubGlobal('localStorage', new Proxy({}, {
    get() { throw new Error('denied') }, set() { throw new Error('denied') },
  }))
  start(good)
  track('feed', { cache: cacheResult('billing', 'v1') })
  track('route')
  const [feed, route] = sent().map(({ events: [event] }) => event)
  expect(feed.data.baseData.properties.cache).toBe('unknown')
  expect(feed.tags['ai.user.id']).toMatch(/^[0-9a-f-]{36}$/)
  expect(route.tags).toEqual(feed.tags)
})

it('a file is a hit only when its version is the one this browser got last time', () => {
  start(good)
  expect(['v1', 'v1', 'v2', null].map((version) => cacheResult('billing', version))).toEqual(['miss', 'hit', 'miss', 'unknown'])
  expect(cacheResult('operations', 'v2')).toBe('miss')
})

it('says nothing when the request fails or the browser has no fetch', async () => {
  const unhandled = vi.fn()
  process.on('unhandledRejection', unhandled)
  start(good)
  fetch.mockRejectedValue(new Error('blocked'))
  track('route')
  fetch.mockImplementation(() => { throw new Error('no') })
  track('route')
  vi.stubGlobal('fetch', undefined)
  track('route')
  await new Promise((r) => setTimeout(r, 10))
  process.off('unhandledRejection', unhandled)
  expect(unhandled).not.toHaveBeenCalled()
})
