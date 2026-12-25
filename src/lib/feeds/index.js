// the one way in to the feed data (#51). plain js on purpose: no svelte, no stores and no $lib
// alias, so any front end can import it.
import * as sharepoint from './sharepoint.js'
import * as blob from './blob.js'
import { track } from '../telemetry.js'

const sources = { sharepoint, blob }

// getToken(scopes) returns an access token, each source asks for its own audience.
// returns every feed merged into one object: { BillingV1: {...}, EbeV1, OperationsV1, MaintenanceV1 }
export const loadFeeds = async (getToken, { source = 'sharepoint', ...options } = {}) => {
  if (!Object.hasOwn(sources, source)) throw new Error(`no data source called ${source}`)
  const began = performance.now()

  // no token means nobody is signed in, or the page is on its way to the sign-in page. read nothing
  const requireToken = async (scopes) => {
    const token = await getToken(scopes)
    if (!token) throw new Error('no access token, not reading any data')
    return token
  }
  const files = await sources[source].listFeeds(requireToken, options)

  // a file that fails is left out, so only the cards that read it show an error (#29)
  const parts = await Promise.all(files.map(({ name, read }) => read().catch((e) => {
    console.error(`skipping ${name}`, e)
    return {}
  })))
  // ready counts from the start of the page load, so the app's own download and the token are in it
  const ready = performance.now()
  track('load', { source }, { ready: Math.round(ready), feeds: Math.round(ready - began) })
  return Object.assign({}, ...parts)
}
