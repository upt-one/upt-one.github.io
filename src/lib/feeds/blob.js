// the feed zips in blob storage, read by name with the user's own sign-in (#51).
// feeds/Modules/Set-FeedBlob writes them. docs/data-plane.md has the picture.
import { unpack } from './unpack.js'
import { track, cacheResult } from '../telemetry.js'

const scopes = ['https://storage.azure.com/user_impersonation']
const feeds = ['billing', 'operations', 'maintenance']

export const listFeeds = async (getToken, { blobBase = 'https://frtlkpidb.blob.core.windows.net/feeds' } = {}) => {
  const token = await getToken(scopes)
  const read = async (feed) => {
    const res = await fetch(`${blobBase}/${feed}.zip`, {
      // same url every run, so always ask. the browser may keep its copy when azure says it's current
      cache: 'no-cache',
      headers: { Authorization: `Bearer ${token}`, 'x-ms-version': '2023-11-03' },
    })
    if (!res.ok) throw new Error(`blob read failed for ${feed}: ${res.status} ${res.statusText}`)
    const json = await unpack(await res.arrayBuffer())
    track('feed', { source: 'blob', feed, cache: cacheResult(feed, res.headers.get('last-modified')) })
    return json
  }
  return feeds.map((feed) => ({ name: feed, read: () => read(feed) }))
}
