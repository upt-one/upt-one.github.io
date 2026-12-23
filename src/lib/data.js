import { writable } from 'svelte/store';
import { loadFeeds } from './feeds/index.js';
import { useMock, useLocalData } from './env';
import { mockData } from './mock';

export const data = writable(null);

// blob storage is the live source. ?data=sharepoint on the url reads the other copy for one visit
// (docs/data-plane.md). local dev has no sign-in and its proxy only knows sharepoint (#89).
const defaultSource = useLocalData ? 'sharepoint' : 'blob';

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
