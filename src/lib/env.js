// Build-time environment flags exposed via Vite's import.meta.env.
//
// VITE_USE_MOCK: when true, dashboard bypasses MSAL login + Graph fetch
// and uses the fixtures in /mocks/ at the repo root instead. Useful for local
// dev without an M365 login and for tests.
//
// Set via: VITE_USE_MOCK=1 npm run dev
// Or use the npm script: npm run dev:mock

export const useMock = !!import.meta.env.VITE_USE_MOCK;

// VITE_LOCAL_DATA: local real-data run, no sign-in. MSAL is skipped and the Graph read goes to
// the dev server's /__graph proxy, which holds the token (scripts/dev-local.ps1).
export const useLocalData = !!import.meta.env.VITE_LOCAL_DATA;

// where usage events go (docs/development.md § usage events). empty is off: only a production build
// on real data that was given a connection string sends anything.
export const telemetryTarget = import.meta.env.PROD && !useMock && !useLocalData
    ? import.meta.env.VITE_APPINSIGHTS_CONNECTION_STRING
    : '';
