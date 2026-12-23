import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const WORKSPACE_SCOPES = [
  'https://www.googleapis.com/auth/gmail.send',
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/contacts',
] as const;

export const ADMIN_EMAILS = new Set([
  'yy7379627@gmail.com',
  'yadavyuvraj915@gmail.com',
]);

// Cache OAuth access token strictly in memory (never localStorage/sessionStorage)
let cachedWorkspaceToken: string | null = null;
let isSigningIn = false;

onAuthStateChanged(auth, (user) => {
  if (!user && !isSigningIn) {
    cachedWorkspaceToken = null;
  }
});

export function isAuthorizedAdminEmail(user: User | null): boolean {
  if (!user || !user.email || !user.emailVerified) return false;
  return ADMIN_EMAILS.has(user.email.toLowerCase());
}

export async function signInAdminWithGoogle(requestWorkspaceScopes = false): Promise<{
  user: User;
  idToken: string;
  accessToken: string | null;
}> {
  const provider = new GoogleAuthProvider();
  if (requestWorkspaceScopes) {
    for (const scope of WORKSPACE_SCOPES) {
      provider.addScope(scope);
    }
  }
  provider.setCustomParameters({ prompt: 'select_account' });

  isSigningIn = true;
  try {
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (credential?.accessToken && requestWorkspaceScopes) {
      cachedWorkspaceToken = credential.accessToken;
    }
    const idToken = await result.user.getIdToken();
    return {
      user: result.user,
      idToken,
      accessToken: cachedWorkspaceToken,
    };
  } catch (err) {
    console.error('Admin Google sign-in error:', err);
    throw err;
  } finally {
    isSigningIn = false;
  }
}

export function formatAuthError(error: unknown, withWorkspaceScopes = false): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '')
      : '';
  const rawMessage = error instanceof Error ? error.message : String(error ?? '');

  switch (code) {
    case 'auth/popup-blocked':
      return 'Sign-in pop-up was blocked by your browser. Please allow pop-ups for this site or open the app in a new tab, then try again.';
    case 'auth/popup-closed-by-user':
      return withWorkspaceScopes
        ? 'The Google permission pop-up was closed before finishing. Try again or use standard "Sign in with Google" to open the dashboard first.'
        : 'The sign-in window was closed before completing login. Please try again.';
    case 'auth/cancelled-popup-request':
      return 'Another sign-in window was already open. Close extra pop-ups and try again.';
    case 'auth/unauthorized-domain':
      return `This domain (${window.location.hostname}) is not authorized for Google Sign-In. Open the app using its primary preview URL or add this domain in Firebase Console > Authentication > Settings > Authorized domains.`;
    case 'auth/operation-not-allowed':
      return 'Google Sign-In is not enabled in Firebase Authentication. Enable the Google provider in Firebase Console.';
    case 'auth/network-request-failed':
      return 'Network error while contacting Google Sign-In. Check your internet connection, VPN, or ad blocker and try again.';
    case 'auth/web-storage-unsupported':
      return 'Browser storage is blocked in this embedded view. Open the app in a new browser tab and enable cookies/storage to sign in.';
    case 'auth/user-disabled':
      return 'This Google account has been disabled in Firebase Authentication.';
    case 'auth/internal-error':
      return withWorkspaceScopes
        ? 'Google rejected or interrupted the Gmail & Contacts sign-in request. Try using standard "Sign in with Google" above to enter the dashboard first.'
        : 'Google Sign-In encountered an internal error. Try disabling strict ad/tracker blockers or opening the app in a new tab.';
    case 'auth/invalid-api-key':
    case 'auth/app-not-authorized':
      return 'Firebase Authentication configuration mismatch. Please verify your Firebase app settings.';
    case 'auth/too-many-requests':
      return 'Too many sign-in attempts in a short time. Please wait a moment and try again.';
    default:
      if (withWorkspaceScopes) {
        return `Could not connect Gmail & Contacts${code ? ` (${code})` : ''}. Try using standard "Sign in with Google" above to sign in first.`;
      }
      if (code) {
        return `Sign-in failed (${code}). Please allow pop-ups or open the app in a new tab and try again.`;
      }
      if (rawMessage && rawMessage.length < 180) {
        return `Sign-in failed: ${rawMessage}`;
      }
      return 'Sign-in could not be completed. Please allow pop-ups and try again.';
  }
}

export function getWorkspaceAccessToken(): string | null {
  return cachedWorkspaceToken;
}

export function clearWorkspaceAccessToken(): void {
  cachedWorkspaceToken = null;
}

export async function signOutAdmin(): Promise<void> {
  cachedWorkspaceToken = null;
  await signOut(auth);
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
