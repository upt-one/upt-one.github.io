// the feed files as zips in one sharepoint folder, listed and downloaded through graph.
import { unpack } from './unpack.js';
import { graphContentEndpoint } from '../graph.config.js';
import { callMSGraph } from '../graph.js';
import { getZip, putZip, keepOnly } from '../zip-cache.js';
import { track } from '../telemetry.js';

const scopes = ['User.Read', 'Files.Read.All'];
const dbg = (...x) => globalThis.dbg && console.log(...x);

const download = async (url) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`download failed: ${response.status} ${response.statusText}`);
  return response.arrayBuffer();
}

// graph's listing says which version is current. the cached zip is used only when it is that one.
const fromCache = async ({ name, lastModifiedDateTime }) => {
  const cached = await getZip(name);
  if (!lastModifiedDateTime || cached?.version !== lastModifiedDateTime) throw new Error('not cached');
  const json = await unpack(cached.bytes);
  dbg("using cache for", name);
  // no file name: this reads whatever is in the folder, so the name isn't ours
  track('feed', { source: 'sharepoint', cache: 'hit' });
  return json;
}

const fromSharePoint = async ({ name, lastModifiedDateTime, "@microsoft.graph.downloadUrl": url }) => {
  const bytes = await download(url);
  const json = await unpack(bytes);
  // the page does not wait for the save, and a save that fails only costs the next visit a download
  if (lastModifiedDateTime) putZip(name, lastModifiedDateTime, bytes).catch(e => dbg("not cached", name, e));
  dbg("using fresh data for", name);
  track('feed', { source: 'sharepoint', cache: 'miss' });
  return json;
}

// these three used to be kept in localStorage, unpacked and compressed again (#136). a browser
// that denies localStorage throws on touching it, and has no old copies to drop.
const dropOldCopies = () => {
  try {
    ["BillingV1.zip", "OperationsV1.zip", "MaintenanceV1.zip"].forEach(x => localStorage.removeItem(x));
  } catch (e) {
    dbg("old copies not dropped", e);
  }
}

// one { name, read } per file. a failed listing throws, so the page shows why (#29)
export const listFeeds = async (getToken, { graphBase = 'https://graph.microsoft.com' } = {}) => {
  const files = await callMSGraph(
    graphContentEndpoint.replace('https://graph.microsoft.com', graphBase), await getToken(scopes));

  dropOldCopies();
  keepOnly(files.map(x => x.name)).catch(e => dbg("cache not cleaned", e));

  return files.map(f => ({ name: f.name, read: () => fromCache(f).catch(() => fromSharePoint(f)) }));
}
