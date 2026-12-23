import { describe, it, expect, vi, beforeEach } from 'vitest'

// a two-file listing from graph, a cache held in a Map, and zips that are json text.
// indexeddb itself is tested in a browser, e2e/tests/zip-cache.spec.js
vi.mock('../graph.js', () => ({ callMSGraph: vi.fn() }))
vi.mock('../zip-cache.js', () => ({ getZip: vi.fn(), putZip: vi.fn(), keepOnly: vi.fn() }))
vi.mock('unzipit', () => ({
  unzipRaw: async (bytes) => ({ entries: [{ json: async () => JSON.parse(bytes) }] }),
}))

// node's own localStorage global shadows happy-dom's and is undefined without a file, so stub
// one that lists its keys as own properties, the way a browser's does
const stubStorage = () => vi.stubGlobal('localStorage', Object.create({
  removeItem(k) { delete this[k] },
}))

import { loadFeeds } from './index.js'
import { callMSGraph } from '../graph.js'
import { getZip, putZip, keepOnly } from '../zip-cache.js'

const getToken = vi.fn(async () => 'the-token')
const file = (name, version = 'v1') => ({
  name,
  lastModifiedDateTime: version,
  '@microsoft.graph.downloadUrl': `https://example.test/${name}`,
})
const billing = JSON.stringify({ BillingV1: { a: 1 } })
const operations = JSON.stringify({ OperationsV1: { b: 2 } })
const cache = new Map()
let served

beforeEach(() => {
  vi.clearAllMocks()
  stubStorage()
  cache.clear()
  served = { 'billing.zip': billing, 'operations.zip': operations }
  callMSGraph.mockResolvedValue([file('billing.zip'), file('operations.zip')])
  getZip.mockImplementation(async (name) => cache.get(name))
  putZip.mockImplementation(async (name, version, bytes) => { cache.set(name, { version, bytes }) })
  keepOnly.mockResolvedValue()
  vi.stubGlobal('fetch', vi.fn(async (url) => {
    const body = served[url.split('/').pop()]
    return { ok: !!body, status: body ? 200 : 404, statusText: '', arrayBuffer: async () => body }
  }))
})

const both = { BillingV1: { a: 1 }, OperationsV1: { b: 2 } }

describe('loadFeeds from sharepoint', () => {
  it('is the default source and lists the files with a graph token', async () => {
    expect(await loadFeeds(getToken)).toEqual(both)
    expect(getToken.mock.calls).toEqual([[['User.Read', 'Files.Read.All']]])
    expect(callMSGraph.mock.calls[0][1]).toBe('the-token')
  })

  it('downloads every file once, then reads the cache while the version holds', async () => {
    expect(await loadFeeds(getToken)).toEqual(both)
    expect(await loadFeeds(getToken)).toEqual(both)
    expect(fetch).toHaveBeenCalledTimes(2)
  })

  it('downloads only the file whose version changed', async () => {
    await loadFeeds(getToken)
    served['billing.zip'] = JSON.stringify({ BillingV1: { a: 9 } })
    callMSGraph.mockResolvedValue([file('billing.zip', 'v2'), file('operations.zip')])
    expect((await loadFeeds(getToken)).BillingV1).toEqual({ a: 9 })
    expect(fetch.mock.calls.map(([url]) => url.split('/').pop())).toEqual(['billing.zip', 'operations.zip', 'billing.zip'])
  })

  it('saves the zip, its version and nothing else', async () => {
    await loadFeeds(getToken)
    expect(putZip).toHaveBeenCalledWith('billing.zip', 'v1', billing)
  })

  it('downloads again when the cached zip does not unpack', async () => {
    cache.set('billing.zip', { version: 'v1', bytes: 'not a zip' })
    expect(await loadFeeds(getToken)).toEqual(both)
  })

  it('works with storage denied', async () => {
    for (const f of [getZip, putZip, keepOnly]) f.mockRejectedValue(new Error('denied'))
    expect(await loadFeeds(getToken)).toEqual(both)
  })

  it('neither reuses nor saves a file graph gives no version for', async () => {
    callMSGraph.mockResolvedValue([file('billing.zip', undefined)].map((f) => ({ ...f, lastModifiedDateTime: undefined })))
    cache.set('billing.zip', { version: undefined, bytes: JSON.stringify({ BillingV1: { a: 'old' } }) })
    expect(await loadFeeds(getToken)).toEqual({ BillingV1: { a: 1 } })
    expect(putZip).not.toHaveBeenCalled()
  })

  it('clears the old localStorage copies and leaves the rest of localStorage alone', async () => {
    Object.assign(localStorage, { 'BillingV1.zip': 'old', 'unrelated.zip': 'keep', 'msal.account.keys': 'keep' })
    await loadFeeds(getToken)
    expect(Object.keys(localStorage)).toEqual(['unrelated.zip', 'msal.account.keys'])
    expect(keepOnly).toHaveBeenCalledWith(['billing.zip', 'operations.zip'])
  })

  it('skips a file that fails to download or unpack, keeps the rest and does not cache it (#29)', async () => {
    served['billing.zip'] = 'corrupt'
    expect(await loadFeeds(getToken)).toEqual({ OperationsV1: { b: 2 } })
    delete served['billing.zip']
    const error = vi.spyOn(console, 'error')
    expect(await loadFeeds(getToken)).toEqual({ OperationsV1: { b: 2 } })
    expect(`${error.mock.calls[0][1]}`).toContain('404')
    expect([...cache.keys()]).toEqual(['operations.zip'])
  })

  it('gives an empty object when every file fails, so each card shows its own error', async () => {
    served = {}
    expect(await loadFeeds(getToken)).toEqual({})
  })

  it('throws when the listing fails (#29)', async () => {
    callMSGraph.mockRejectedValue(new Error('file listing failed: 503'))
    await expect(loadFeeds(getToken)).rejects.toThrow('503')
  })

  it('refuses a source it does not have', async () => {
    await expect(loadFeeds(getToken, { source: 'nope' })).rejects.toThrow('no data source called nope')
  })
})
