import { writable } from 'svelte/store';
import { PublicClientApplication, InteractionRequiredAuthError } from '@azure/msal-browser';
import { useMock, useLocalData } from './env';
import { mockUser } from './mock';
export const user = writable(null);

import { msalConfig, loginRequest } from "./auth.config";

// In mock mode, skip MSAL entirely. The real PublicClientApplication
// initialization triggers redirect-handling on load even before getAuth()
// is called, so we conditionally construct it.
const oMsal = useMock || useLocalData ? null : new PublicClientApplication(msalConfig);
if (oMsal) await oMsal.initialize();

// a redirect leaves the page. if the code ever gets past one, this attempt is over: it has no
// account and no token, so it must end here and not go on to read data
const leavePage = async (redirect) => {
    await redirect;
    throw new Error('Signing in. If this message stays, try again.');
};

export const getAuth = async () => {
    if (useMock) {
        user.set(mockUser.username);
        return mockUser;
    }
    if (useLocalData) {
        // the dev server's /__graph proxy holds the real token, nothing to sign in to here
        user.set('local data');
        return { username: 'local data' };
    }
    await oMsal.handleRedirectPromise();
    const account = oMsal.getAllAccounts()[0] ?? await leavePage(oMsal.loginRedirect(loginRequest));
    user.set(account.username);
    return account;
};

// one token per audience: graph and storage each need their own, so the data source names its scopes
export const getToken = async (scopes) => {
    if (useLocalData) return 'held-by-dev-proxy';
    const account = oMsal.getAllAccounts()[0];
    if (!account) throw new Error('not signed in');
    const request = { scopes, account };
    try {
        return (await oMsal.acquireTokenSilent(request)).accessToken;
    } catch (e) {
        if (!(e instanceof InteractionRequiredAuthError)) throw e;
        return leavePage(oMsal.acquireTokenRedirect(request));
    }
};
