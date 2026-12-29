// Build source for assets/neon-auth.js (the browser bundle the site loads).
// Rebuild with: npm run build:auth
import { createAuthClient } from '@neon/neon-js/auth';

// Neon Managed Auth base URL for the Mastermind project's production branch.
// Keep in sync with the trusted domains configured in the Neon console.
const AUTH_URL = 'https://ep-late-wave-bhdfx3to.neonauth.c-10.eu-central-1.aws.neon.tech/neondb/auth';

const authClient = createAuthClient(AUTH_URL);

async function signIn(email, password) {
  return authClient.signIn.email({ email, password });
}

async function signUp(email, password, name) {
  return authClient.signUp.email({ email, password, name });
}

async function requestPasswordReset(email, redirectTo) {
  return authClient.requestPasswordReset({ email, redirectTo });
}

async function resetPassword(newPassword, token) {
  return authClient.resetPassword({ newPassword, token });
}

async function getSession() {
  return authClient.getSession();
}

async function signOut() {
  return authClient.signOut();
}

async function verifyEmail(token) {
  return authClient.verifyEmail({ token });
}

// Global surface used by the classic inline scripts on login.html / index.html.
globalThis.MMNeon = {
  signIn, signUp, requestPasswordReset, resetPassword, getSession, signOut, verifyEmail,
  auth: { getSession, signOut },
};