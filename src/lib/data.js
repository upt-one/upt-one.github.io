import { writable } from 'svelte/store';
export const data = writable(null);

import { graphContentEndpoint } from "./graph.config";
import { callMSGraph } from './graph';
import { unzipRaw } from 'unzipit';
import { getZip, putZip, keepOnly } from './zip-cache';
import { useMock, useLocalData } from './env';
import { mockData } from './mock';

const dbg = (...x) => window["dbg"] && console.log(...x);

const unpack = async (bytes) => {
  const { entries } = await unzipRaw(bytes);
  return entries[0].json();
}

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
  return json;
}

const fromSharePoint = async ({ name, lastModifiedDateTime, "@microsoft.graph.downloadUrl": url }) => {
  const bytes = await download(url);
  const json = await unpack(bytes);
  // the page does not wait for the save, and a save that fails only costs the next visit a download
  if (lastModifiedDateTime) putZip(name, lastModifiedDateTime, bytes).catch(e => dbg("not cached", name, e));
  dbg("using fresh data for", name);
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

export const getData = async (accessToken) => {
  if (useMock) {
    data.set(mockData);
    window["dbg"] && (window.json = mockData);
    return;
  }

  const endpoint = useLocalData ? graphContentEndpoint.replace('https://graph.microsoft.com', '/__graph') : graphContentEndpoint;
  const files = await callMSGraph(endpoint, accessToken);

  dropOldCopies();
  keepOnly(files.map(x => x.name)).catch(e => dbg("cache not cleaned", e));

  // a file that fails to download is left out, so only the cards that read it show an error (#29)
  const loadFile = f => fromCache(f)
    .catch(() => fromSharePoint(f))
    .catch(e => {
      console.error(`skipping ${f.name}`, e);
      return {};
    });
  const merged = Object.assign({}, ...await Promise.all(files.map(loadFile)));
  data.set(merged);
  window["dbg"] && (window.json = merged);
}
