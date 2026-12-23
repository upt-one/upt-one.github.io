// what loadFeeds does with a source is covered by the tests in feeds/. this is only the store and
// which source it asks for.
import { it, expect, vi, beforeEach, afterEach } from 'vitest'
import { get } from 'svelte/store'

vi.mock('./env', () => ({ useMock: false, useLocalData: false }))
vi.mock('./mock', () => ({ mockData: {} }))
vi.mock('./feeds/index.js', () => ({ loadFeeds: vi.fn(async () => ({ BillingV1: { a: 1 } })) }))

import { getData, data } from './data.js'
import { loadFeeds } from './feeds/index.js'

const getToken = async () => 'token'
beforeEach(() => data.set(null))
afterEach(() => vi.unstubAllGlobals())

it('puts the feeds in the store, from blob unless told otherwise', async () => {
  await getData(getToken)
  expect(get(data)).toEqual({ BillingV1: { a: 1 } })
  expect(loadFeeds).toHaveBeenLastCalledWith(getToken, { source: 'blob' })
})

it('?data=sharepoint reads the other copy', async () => {
  vi.stubGlobal('location', { search: '?debug&data=sharepoint' })
  await getData(getToken)
  expect(loadFeeds).toHaveBeenLastCalledWith(getToken, { source: 'sharepoint' })
})
