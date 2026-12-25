// Smoke test for the env module — verifies vitest pipeline works end-to-end
// and that VITE_USE_MOCK is read correctly when set via vitest.config.js's
// test.env block.

import { describe, it, expect, vi, afterEach } from 'vitest';
import { useMock } from './env';

describe('env', () => {
    it('useMock is true in test environment (vitest.config sets VITE_USE_MOCK=1)', () => {
        expect(useMock).toBe(true);
    });
});

describe('telemetryTarget', () => {
    const live = { PROD: '1', VITE_USE_MOCK: '', VITE_LOCAL_DATA: '', VITE_APPINSIGHTS_CONNECTION_STRING: 'a string' };
    const targetWith = async (env) => {
        for (const [k, v] of Object.entries({ ...live, ...env })) vi.stubEnv(k, v);
        vi.resetModules();
        return (await import('./env.js')).telemetryTarget;
    };
    afterEach(() => vi.unstubAllEnvs());

    it('is the connection string in a production build on real data', async () => {
        expect(await targetWith({})).toBe('a string');
    });
    for (const [where, env] of [
        ['a dev server or a test', { PROD: '' }],
        ['mock mode', { VITE_USE_MOCK: '1' }],
        ['local data', { VITE_LOCAL_DATA: '1' }],
        ['a build with no connection string', { VITE_APPINSIGHTS_CONNECTION_STRING: '' }],
    ]) {
        it(`is empty in ${where}`, async () => {
            expect(await targetWith(env)).toBeFalsy();
        });
    }
});
