import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  ArrowLeft,
  LayoutDashboard,
  FolderKanban,
  Cpu,
  BookOpen,
  User as UserIcon,
  GraduationCap,
  Mail,
  Users,
  Film,
  LogOut,
  Database,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  auth,
  isAuthorizedAdminEmail,
  signInAdminWithGoogle,
  signOutAdmin,
  getWorkspaceAccessToken,
  formatAuthError,
} from '../../lib/firebase.ts';
import {
  fetchAdminPortfolio,
  seedDefaultPortfolioToFirestore,
} from '../../lib/portfolioService.ts';
import { AdminGoogleSignIn } from './AdminGoogleSignIn.tsx';
import { OutreachConsole } from './OutreachConsole.tsx';
import {
  ProfileEditor,
  ProjectsEditor,
  SkillsEditor,
  LearningEditor,
  EducationCertsEditor,
} from './ContentEditors.tsx';
import { VideoStudioPanel } from '../VideoStudioPanel.tsx';
import type { ContactMessage, PortfolioSnapshot } from '../../types/portfolio.ts';

type AdminTab =
  | 'overview'
  | 'projects'
  | 'skills'
  | 'learning'
  | 'profile'
  | 'education'
  | 'messages'
  | 'contacts'
  | 'video';

interface AdminDashboardProps {
  onBackToPortfolio: () => void;
  onPortfolioChanged: () => void;
}

const TABS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'skills', label: 'Expertise', icon: Cpu },
  { id: 'learning', label: 'Learning Lab', icon: BookOpen },
  { id: 'profile', label: 'Profile & Resume', icon: UserIcon },
  { id: 'education', label: 'Education & Journey', icon: GraduationCap },
  { id: 'messages', label: 'Messages & Gmail', icon: Mail },
  { id: 'contacts', label: 'Google Contacts', icon: Users },
  { id: 'video', label: 'Video Studio', icon: Film },
];

export function AdminDashboard({ onBackToPortfolio, onPortfolioChanged }: AdminDashboardProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [workspaceToken, setWorkspaceToken] = useState<string | null>(getWorkspaceAccessToken());
  const [signingIn, setSigningIn] = useState(false);
  const [signingInMode, setSigningInMode] = useState<'basic' | 'workspace' | null>(null);
  const [authNotice, setAuthNotice] = useState('');

  const [tab, setTab] = useState<AdminTab>('overview');
  const [data, setData] = useState<(PortfolioSnapshot & { messages: ContactMessage[] }) | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [seeding, setSeeding] = useState(false);
  const [notice, setNotice] = useState('');
  const [noticeTone, setNoticeTone] = useState<'info' | 'error'>('info');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setWorkspaceToken(getWorkspaceAccessToken());
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const showNotice = (msg: string, tone: 'info' | 'error' = 'info') => {
    setNotice(msg);
    setNoticeTone(tone);
    window.setTimeout(() => setNotice(''), 6000);
  };

  const loadData = async () => {
    if (!user || !isAuthorizedAdminEmail(user)) return;
    setLoadingData(true);
    setLoadError('');
    try {
      await user.getIdToken();
      const snapshot = await fetchAdminPortfolio();
      setData(snapshot);
    } catch (err) {
      console.error('Failed to load admin portfolio:', err);
      const msg = 'Could not load Firestore collections. Check your connection and account permissions, then try again.';
      setLoadError(msg);
      showNotice(msg, 'error');
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (user && isAuthorizedAdminEmail(user)) {
      loadData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleSignIn = async (includeWorkspace = false) => {
    setSigningIn(true);
    setSigningInMode(includeWorkspace ? 'workspace' : 'basic');
    setAuthNotice('');
    try {
      const res = await signInAdminWithGoogle(includeWorkspace);
      if (!isAuthorizedAdminEmail(res.user)) {
        await signOutAdmin();
        setAuthNotice(
          `Signed in as ${res.user.email ?? 'unknown'}, which is not an authorized admin account for this portfolio.`,
        );
        return;
      }
      setUser(res.user);
      setWorkspaceToken(res.accessToken);
    } catch (err) {
      setAuthNotice(formatAuthError(err, includeWorkspace));
    } finally {
      setSigningIn(false);
      setSigningInMode(null);
    }
  };

  const handleConnectWorkspace = async () => {
    setSigningIn(true);
    setSigningInMode('workspace');
    try {
      const res = await signInAdminWithGoogle(true);
      if (!isAuthorizedAdminEmail(res.user)) {
        await signOutAdmin();
        setAuthNotice(
          `Signed in as ${res.user.email ?? 'unknown'}, which is not an authorized admin account for this portfolio.`,
        );
        return;
      }
      setUser(res.user);
      setWorkspaceToken(res.accessToken);
      if (res.accessToken) {
        showNotice('Connected Gmail and Google Contacts for this session.');
      } else {
        showNotice('Signed in, but Google did not return a Gmail/Contacts access token. Please allow the requested permissions.', 'error');
      }
    } catch (err) {
      showNotice(formatAuthError(err, true), 'error');
    } finally {
      setSigningIn(false);
      setSigningInMode(null);
    }
  };

  const handleSaved = () => {
    loadData();
    onPortfolioChanged();
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedDefaultPortfolioToFirestore();
      await loadData();
      onPortfolioChanged();
      showNotice('Initialized Firestore with Yuvraj Yadav default portfolio content.');
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Unable to seed Firestore.', 'error');
    } finally {
      setSeeding(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--canvas)] text-[var(--ink-muted)] text-sm">
        <Loader2 className="w-5 h-5 animate-spin mr-2" /> Checking session...
      </div>
    );
  }

  if (!user || !isAuthorizedAdminEmail(user)) {
    return (
      <AdminGoogleSignIn
        onSignIn={() => handleSignIn(false)}
        onSignInWithWorkspace={() => handleSignIn(true)}
        onBack={onBackToPortfolio}
        isSigningIn={signingIn}
        signingInMode={signingInMode}
        notice={authNotice}
        currentEmail={user && !isAuthorizedAdminEmail(user) ? user.email : null}
      />
    );
  }

  const isEmptyDb =
    data && data.projects.length === 0 && data.skills.length === 0 && data.learningUpdates.length === 0;

  return (
    <div className="min-h-screen bg-[var(--canvas)] text-[var(--ink)] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-[var(--hairline)] bg-[var(--surface)] p-4 flex flex-col gap-4">
        <div className="flex items-center justify-between px-2">
          <span className="font-display text-base font-semibold tracking-tight">Portfolio Admin</span>
          <button
            type="button"
            onClick={onBackToPortfolio}
            className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Live Site
          </button>
        </div>

        <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === id
                  ? 'bg-[var(--accent)] text-white'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-elevated)]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="hidden lg:block mt-auto pt-4 border-t border-[var(--hairline)] space-y-3 px-2">
          <p className="text-xs text-[var(--ink-muted)] truncate">{user.email}</p>
          <button
            type="button"
            onClick={async () => {
              await signOutAdmin();
              setWorkspaceToken(null);
            }}
            className="inline-flex items-center gap-2 text-xs font-medium text-[var(--ink-secondary)] hover:text-red-400 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 lg:p-10 max-w-6xl w-full mx-auto space-y-6">
        {notice && (
          <div
            role={noticeTone === 'error' ? 'alert' : 'status'}
            className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm ${
              noticeTone === 'error'
                ? 'border-amber-500/35 bg-amber-500/10 text-amber-800 dark:text-amber-300'
                : 'border-cyan-500/30 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300'
            }`}
          >
            {noticeTone === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span>{notice}</span>
          </div>
        )}

        {loadingData && !data ? (
          <div className="py-24 flex items-center justify-center text-sm text-[var(--ink-muted)]">
            <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading portfolio records...
          </div>
        ) : loadError && !data ? (
          <div className="py-16 max-w-md mx-auto text-center space-y-4">
            <AlertCircle className="w-8 h-8 mx-auto text-amber-500" />
            <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">{loadError}</p>
            <button
              type="button"
              onClick={loadData}
              className="px-4 py-2 rounded-lg bg-[var(--accent)] text-white text-xs font-medium cursor-pointer"
            >
              Retry Loading
            </button>
          </div>
        ) : data ? (
          <>
            {tab === 'overview' && (
              <div className="space-y-8">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight">
                      Dashboard Overview
                    </h1>
                    <p className="text-sm text-[var(--ink-muted)] mt-1">
                      Manage live portfolio content synced automatically to Firestore.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSeed}
                    disabled={seeding}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--hairline-strong)] hover:border-[var(--accent)] bg-[var(--surface)] text-xs font-medium text-[var(--ink)] cursor-pointer"
                  >
                    {seeding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Database className="w-3.5 h-3.5" />}
                    {isEmptyDb ? 'Initialize Default Portfolio' : 'Reset to Default Seed'}
                  </button>
                </div>

                {isEmptyDb && (
                  <div className="flex items-start gap-3 rounded-xl border border-blue-500/30 bg-blue-500/10 p-4 text-sm text-blue-700 dark:text-blue-200">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <p>
                      Your Firestore database is ready and currently empty. Click{' '}
                      <strong>Initialize Default Portfolio</strong> above to populate your starter projects, skills, and learning log so you can edit them here.
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: 'Projects', count: data.projects.length, target: 'projects' as AdminTab },
                    { label: 'Skills', count: data.skills.length, target: 'skills' as AdminTab },
                    { label: 'Learning Updates', count: data.learningUpdates.length, target: 'learning' as AdminTab },
                    { label: 'Inquiries', count: data.messages.length, target: 'messages' as AdminTab },
                  ].map((stat) => (
                    <button
                      key={stat.label}
                      type="button"
                      onClick={() => setTab(stat.target)}
                      className="text-left rounded-xl border border-[var(--hairline)] hover:border-[var(--accent)] bg-[var(--surface)] p-5 transition-colors cursor-pointer"
                    >
                      <p className="text-xs text-[var(--ink-muted)]">{stat.label}</p>
                      <p className="font-display text-3xl font-semibold font-mono mt-2">{stat.count}</p>
                    </button>
                  ))}
                </div>

                {!workspaceToken && (
                  <div className="rounded-xl border border-[var(--hairline)] bg-[var(--surface)] p-5 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-[var(--ink)]">Connect Gmail &amp; Google Contacts</p>
                      <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                        Reconnect to refresh your in-memory session for inbox replies and contacts sync.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleConnectWorkspace}
                      disabled={signingIn}
                      className="px-4 py-2 rounded-lg bg-[var(--accent)] disabled:opacity-60 text-white text-xs font-medium cursor-pointer"
                    >
                      {signingIn && signingInMode === 'workspace' ? 'Connecting...' : 'Reconnect Google'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {tab === 'projects' && <ProjectsEditor projects={data.projects} onSaved={handleSaved} onNotice={showNotice} />}
            {tab === 'skills' && <SkillsEditor skills={data.skills} onSaved={handleSaved} onNotice={showNotice} />}
            {tab === 'learning' && <LearningEditor updates={data.learningUpdates} onSaved={handleSaved} onNotice={showNotice} />}
            {tab === 'profile' && <ProfileEditor profile={data.profile} onSaved={handleSaved} onNotice={showNotice} />}
            {tab === 'education' && (
              <EducationCertsEditor
                education={data.education}
                certifications={data.certifications}
                journey={data.journey}
                onSaved={handleSaved}
                onNotice={showNotice}
              />
            )}
            {(tab === 'messages' || tab === 'contacts') && (
              <OutreachConsole
                mode={tab}
                messages={data.messages}
                workspaceToken={workspaceToken}
                onReconnectWorkspace={handleConnectWorkspace}
                onRefreshMessages={loadData}
                onNotice={showNotice}
              />
            )}
            {tab === 'video' && <VideoStudioPanel />}
          </>
        ) : null}
      </main>
    </div>
  );
}
