import { ArrowLeft, AlertCircle, Loader2, ExternalLink, Mail } from 'lucide-react';

interface AdminGoogleSignInProps {
  onSignIn: () => void;
  onSignInWithWorkspace: () => void;
  onBack: () => void;
  isSigningIn: boolean;
  signingInMode?: 'basic' | 'workspace' | null;
  notice?: string;
  currentEmail?: string | null;
}

export function AdminGoogleSignIn({
  onSignIn,
  onSignInWithWorkspace,
  onBack,
  isSigningIn,
  signingInMode,
  notice,
  currentEmail,
}: AdminGoogleSignInProps) {
  const isInIframe = (() => {
    try {
      return window.self !== window.top;
    } catch {
      return true;
    }
  })();

  const displayedNotice =
    notice ||
    (currentEmail
      ? `Currently signed in as ${currentEmail}, which is not an authorized admin account. Choose an authorized portfolio owner account below.`
      : '');

  return (
    <div className="min-h-screen bg-[var(--canvas)] text-[var(--ink)] flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[var(--hairline-strong)] bg-[var(--surface)] p-8 space-y-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to portfolio
        </button>

        <div className="space-y-2">
          <h1 className="font-display text-2xl font-semibold tracking-tight">
            Portfolio Admin
          </h1>
          <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
            Sign in with your verified Google account to edit projects, skills, learning updates, education, and resume files.
          </p>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            onClick={onSignIn}
            disabled={isSigningIn}
            className="gsi-material-button w-full"
          >
            {isSigningIn && signingInMode !== 'workspace' ? (
              <Loader2 className="w-4 h-4 animate-spin text-slate-700" />
            ) : (
              <svg
                version="1.1"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 48 48"
                className="w-5 h-5 shrink-0"
                aria-hidden="true"
              >
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                <path fill="none" d="M0 0h48v48H0z" />
              </svg>
            )}
            <span>
              {isSigningIn && signingInMode !== 'workspace'
                ? 'Signing in...'
                : 'Sign in with Google'}
            </span>
          </button>

          <button
            type="button"
            onClick={onSignInWithWorkspace}
            disabled={isSigningIn}
            className="w-full h-10 inline-flex items-center justify-center gap-2 rounded-[10px] border border-[var(--hairline-strong)] hover:border-[var(--accent)] bg-transparent text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSigningIn && signingInMode === 'workspace' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Mail className="w-3.5 h-3.5" />
            )}
            <span>
              {isSigningIn && signingInMode === 'workspace'
                ? 'Connecting Google...'
                : 'Sign in & connect Gmail + Contacts'}
            </span>
          </button>
        </div>

        {displayedNotice && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-amber-500/35 bg-amber-500/10 p-3.5 text-xs text-amber-800 dark:text-amber-300 leading-relaxed"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{displayedNotice}</span>
          </div>
        )}

        {isInIframe && (
          <a
            href={window.location.href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 text-xs font-medium text-[var(--accent)] hover:underline"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Open admin page in a new tab if sign-in pop-up is blocked
          </a>
        )}

        <p className="text-xs text-[var(--ink-muted)] leading-relaxed border-t border-[var(--hairline)] pt-4">
          Restricted to authorized portfolio owner accounts. You can connect Gmail and Google Contacts anytime inside the dashboard using an in-memory session token.
        </p>
      </div>
    </div>
  );
}
