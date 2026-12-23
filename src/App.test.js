// the whole app with a pretend msal: what it reads, and that a sign-in in progress reads nothing (#51).
// the same flows against the real msal are in e2e/tests/sign-in.spec.js
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, cleanup, waitFor } from '@testing-library/svelte'
import { get } from 'svelte/store'

const { msal, InteractionRequired } = vi.hoisted(() => ({
  msal: {
    initialize: async () => {},
    handleRedirectPromise: async () => null,
    getAllAccounts: () => [],
    loginRedirect: async () => {},
    acquireTokenSilent: async () => ({ accessToken: 'the-token' }),
    acquireTokenRedirect: async () => {},
  },
  InteractionRequired: class extends Error {},
}))
vi.mock('@azure/msal-browser', () => ({
  PublicClientApplication: class { constructor() { return msal } },
  InteractionRequiredAuthError: InteractionRequired,
}))
vi.mock('$lib/env', () => ({ useMock: false, useLocalData: false }))
vi.mock('$lib/mock', () => ({ mockUser: {}, mockData: {} }))
vi.mock('./Content.svelte', async () => ({ default: (await import('$lib/CardLoading.svelte')).default }))

import App from './App.svelte'
import { data } from '$lib/data.js'

const account = { username: 'someone@example.test' }
const before = { BillingV1: { a: 'from before' } }

beforeEach(() => {
  data.set(before)
  // an empty listing, so a run that does read ends with an empty store and one fetch
  vi.stubGlobal('fetch', vi.fn(async () => new Response('{"value":[]}')))
  msal.getAllAccounts = () => [account]
  msal.loginRedirect = vi.fn(async () => {})
  msal.acquireTokenSilent = vi.fn(async () => ({ accessToken: 'the-token' }))
  msal.acquireTokenRedirect = vi.fn(async () => {})
})
afterEach(() => { cleanup(); vi.unstubAllGlobals(); window.history.replaceState({}, '', '/') })

const readNothing = async (page, message) => {
  await waitFor(() => page.getByText(message))
  expect(fetch).not.toHaveBeenCalled()
  expect(get(data)).toBe(before)
}

for (const source of ['sharepoint', 'blob']) {
  describe(source, () => {
    beforeEach(() => vi.stubGlobal('location', Object.assign(new URL(`http://localhost:3000/?data=${source}`), { reload() {} })))

    it('a login redirect that comes back empty reads nothing', async () => {
      msal.getAllAccounts = () => []
      await readNothing(render(App), /Signing in/)
      expect(msal.loginRedirect).toHaveBeenCalledTimes(1)
      expect(msal.acquireTokenSilent).not.toHaveBeenCalled()
    })

    it('a token redirect that comes back empty reads nothing', async () => {
      msal.acquireTokenSilent.mockRejectedValue(new InteractionRequired())
      await readNothing(render(App), /Signing in/)
      expect(msal.acquireTokenRedirect).toHaveBeenCalledTimes(1)
    })

    it('an empty token reads nothing', async () => {
      msal.acquireTokenSilent.mockResolvedValue({ accessToken: '' })
      await readNothing(render(App), /no access token/)
    })

    it('any other token failure is shown and reads nothing', async () => {
      msal.acquireTokenSilent.mockRejectedValue(new Error('network is down'))
      await readNothing(render(App), /network is down/)
      expect(msal.acquireTokenRedirect).not.toHaveBeenCalled()
    })
  })
}

it('signed in: one silent call for storage, then the three files with that token', async () => {
  render(App)
  await waitFor(() => expect(get(data)).toEqual({}))
  expect(msal.acquireTokenSilent.mock.calls).toEqual([[{ scopes: ['https://storage.azure.com/user_impersonation'], account }]])
  expect(fetch.mock.calls.map(([url]) => url.split('/').at(-1))).toEqual(['billing.zip', 'operations.zip', 'maintenance.zip'])
  expect(fetch.mock.calls[0][1].headers.Authorization).toBe('Bearer the-token')
  expect(msal.loginRedirect).not.toHaveBeenCalled()
})

it('signed in with ?data=sharepoint: one silent call for graph, then the listing with that token', async () => {
  vi.stubGlobal('location', Object.assign(new URL('http://localhost:3000/?data=sharepoint'), { reload() {} }))
  render(App)
  await waitFor(() => expect(get(data)).toEqual({}))
  expect(msal.acquireTokenSilent.mock.calls).toEqual([[{ scopes: ['User.Read', 'Files.Read.All'], account }]])
  expect(fetch).toHaveBeenCalledTimes(1)
  expect(fetch.mock.calls[0][1].headers.get('Authorization')).toBe('Bearer the-token')
  expect(msal.loginRedirect).not.toHaveBeenCalled()
})
