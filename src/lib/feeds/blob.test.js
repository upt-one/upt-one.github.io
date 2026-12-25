import { it, expect, vi, beforeEach } from 'vitest'

// zips that are json text, as in sharepoint.test.js. real zips are in scripts/test-data-plane.mjs
vi.mock('unzipit', () => ({
  unzipRaw: async (bytes) => ({ entries: [{ json: async () => JSON.parse(bytes) }] }),
}))
import { loadFeeds } from './index.js'

const getToken = vi.fn(async () => 'the-token')
const files = {
  billing: { BillingV1: { a: 1 }, EbeV1: { c: 3 } },
  operations: { OperationsV1: { b: 2 } },
  maintenance: { MaintenanceV1: { d: 4 } },
}
let missing
const fetchZip = vi.fn(async (url) => {
  const feed = url.split('/').at(-1).replace('.zip', '')
  return { ok: feed !== missing, status: 404, statusText: 'Not Found', headers: new Headers(), arrayBuffer: async () => JSON.stringify(files[feed]) }
})
vi.stubGlobal('fetch', fetchZip)
beforeEach(() => { vi.clearAllMocks(); missing = null })

it('reads one zip per feed with a storage token and merges them', async () => {
  expect(await loadFeeds(getToken, { source: 'blob' }))
    .toEqual({ ...files.billing, ...files.operations, ...files.maintenance })
  expect(getToken.mock.calls).toEqual([[['https://storage.azure.com/user_impersonation']]])
  const [url, { headers, cache }] = fetchZip.mock.calls[0]
  expect(url).toBe('https://frtlkpidb.blob.core.windows.net/feeds/billing.zip')
  expect(headers.Authorization).toBe('Bearer the-token')
  expect(cache).toBe('no-cache')
})

it('leaves out a feed it cannot read and keeps the rest', async () => {
  missing = 'operations'
  expect(await loadFeeds(getToken, { source: 'blob' })).toEqual({ ...files.billing, ...files.maintenance })
})
