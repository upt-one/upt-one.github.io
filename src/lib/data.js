import { writable } from 'svelte/store';
import { loadFeeds } from './feeds/index.js';
import { useMock, useLocalData } from './env';
import { mockData } from './mock';

export const data = writable(null);

// sharepoint is the live source. ?data=blob on the url reads the staged copy instead, so it can
// be checked on the real site before anyone is switched (docs/data-plane.md).
const defaultSource = 'sharepoint';

export const getData = async (getToken) => {
  const json = useMock
    ? mockData
    : await loadFeeds(getToken, {
      source: new URLSearchParams(location.search).get('data') ?? defaultSource,
      // the local dev server holds the real graph token and proxies the read (#89)
      ...(useLocalData && { graphBase: '/__graph' }),
    });
  data.set(json);
  window["dbg"] && (window.json = json);
}
