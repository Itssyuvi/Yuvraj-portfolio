import { useEffect, useState } from 'react';
import {
  Mail,
  Trash2,
  UserPlus,
  RefreshCw,
  Send,
  Search,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
} from 'lucide-react';
import {
  fetchRecentGmailMessages,
  sendGmailReply,
  fetchGoogleContacts,
  createGoogleContact,
  type GmailMessageSummary,
  type GoogleContactItem,
} from '../../lib/workspace.ts';
import {
  updateContactMessageStatus,
  deleteContactMessage,
} from '../../lib/portfolioService.ts';
import type { ContactMessage, MessageStatus } from '../../types/portfolio.ts';

interface OutreachConsoleProps {
  mode: 'messages' | 'contacts';
  messages: ContactMessage[];
  workspaceToken: string | null;
  onReconnectWorkspace: () => void;
  onRefreshMessages: () => void;
  onNotice: (msg: string) => void;
}

export function OutreachConsole({
  mode,
  messages,
  workspaceToken,
  onReconnectWorkspace,
  onRefreshMessages,
  onNotice,
}: OutreachConsoleProps) {
  // Gmail state
  const [gmailList, setGmailList] = useState<GmailMessageSummary[]>([]);
  const [gmailLoading, setGmailLoading] = useState(false);
  const [gmailError, setGmailError] = useState('');

  // Contacts state
  const [contacts, setContacts] = useState<GoogleContactItem[]>([]);
  const [contactsLoading, setContactsLoading] = useState(false);
  const [contactsError, setContactsError] = useState('');
  const [contactSearch, setContactSearch] = useState('');

  // Reply composer + explicit confirmation dialog
  const [replyTarget, setReplyTarget] = useState<{ to: string; subject: string; messageId?: string } | null>(null);
  const [replyBody, setReplyBody] = useState('');
  const [confirmSend, setConfirmSend] = useState(false);
  const [sending, setSending] = useState(false);

  // Save contact confirmation dialog
  const [saveContactTarget, setSaveContactTarget] = useState<{ name: string; email: string; notes: string } | null>(null);
  const [savingContact, setSavingContact] = useState(false);

  // Delete message confirmation dialog
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);

  const loadGmail = async () => {
    if (!workspaceToken) return;
    setGmailLoading(true);
    setGmailError('');
    try {
      const items = await fetchRecentGmailMessages(workspaceToken, 8);
      setGmailList(items);
    } catch (err) {
      if (err instanceof Error && err.message === 'AUTH_EXPIRED') {
        setGmailError('Your Gmail session expired. Reconnect Google to refresh.');
      } else {
        setGmailError('Unable to load Gmail messages right now.');
      }
    } finally {
      setGmailLoading(false);
    }
  };

  const loadContacts = async () => {
    if (!workspaceToken) return;
    setContactsLoading(true);
    setContactsError('');
    try {
      const items = await fetchGoogleContacts(workspaceToken, 40);
      setContacts(items);
    } catch (err) {
      if (err instanceof Error && err.message === 'AUTH_EXPIRED') {
        setContactsError('Your Google Contacts session expired. Reconnect Google to refresh.');
      } else {
        setContactsError('Unable to load Google Contacts right now.');
      }
    } finally {
      setContactsLoading(false);
    }
  };

  useEffect(() => {
    if (mode === 'messages' && workspaceToken) loadGmail();
    if (mode === 'contacts' && workspaceToken) loadContacts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, workspaceToken]);

  const handleStatusChange = async (msg: ContactMessage, status: MessageStatus) => {
    await updateContactMessageStatus(msg.id, status, msg.notes);
    onRefreshMessages();
    onNotice(`Marked message from ${msg.name} as ${status}.`);
  };

  const executeDeleteMessage = async () => {
    if (!deleteTarget) return;
    await deleteContactMessage(deleteTarget.id);
    setDeleteTarget(null);
    onRefreshMessages();
    onNotice('Deleted contact inquiry.');
  };

  const executeSendReply = async () => {
    if (!replyTarget || !workspaceToken) return;
    setSending(true);
    try {
      await sendGmailReply(workspaceToken, {
        to: replyTarget.to,
        subject: replyTarget.subject,
        body: replyBody,
      });
      if (replyTarget.messageId) {
        await updateContactMessageStatus(replyTarget.messageId, 'replied');
        onRefreshMessages();
      }
      onNotice(`Sent email reply to ${replyTarget.to}.`);
      setReplyTarget(null);
      setReplyBody('');
      setConfirmSend(false);
    } catch (err) {
      setGmailError(
        err instanceof Error && err.message === 'AUTH_EXPIRED'
          ? 'Your Gmail session expired. Reconnect Google and retry.'
          : 'Failed to send reply via Gmail.',
      );
      setConfirmSend(false);
    } finally {
      setSending(false);
    }
  };

  const executeCreateContact = async () => {
    if (!saveContactTarget || !workspaceToken) return;
    setSavingContact(true);
    try {
      await createGoogleContact(workspaceToken, {
        givenName: saveContactTarget.name,
        email: saveContactTarget.email,
        notes: saveContactTarget.notes,
      });
      onNotice(`Saved ${saveContactTarget.name} to Google Contacts.`);
      setSaveContactTarget(null);
      if (mode === 'contacts') loadContacts();
    } catch {
      setContactsError('Unable to save contact. Reconnect Google with Contacts permission and try again.');
      setSaveContactTarget(null);
    } finally {
      setSavingContact(false);
    }
  };

  const filteredContacts = contacts.filter((c) => {
    const q = contactSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      c.displayName.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.organization.toLowerCase().includes(q)
    );
  });

  if (mode === 'contacts') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-[var(--ink)]">Google Contacts</h2>
            <p className="text-sm text-[var(--ink-muted)]">
              Live contacts from your connected Google account. Save new inquiries from the Messages tab.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {workspaceToken ? (
              <button
                type="button"
                onClick={loadContacts}
                disabled={contactsLoading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--hairline-strong)] text-xs font-medium text-[var(--ink)] cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${contactsLoading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            ) : (
              <button
                type="button"
                onClick={onReconnectWorkspace}
                className="px-4 py-2 rounded-lg bg-[var(--accent)] text-white text-xs font-medium cursor-pointer"
              >
                Connect Google Contacts
              </button>
            )}
          </div>
        </div>

        {!workspaceToken ? (
          <div className="rounded-xl border border-[var(--hairline)] bg-[var(--surface)] p-8 text-center space-y-3">
            <p className="text-sm font-medium text-[var(--ink)]">Reconnect to access Google Contacts</p>
            <p className="text-xs text-[var(--ink-muted)] max-w-md mx-auto">
              For security, Workspace access tokens stay in memory only and clear on page refresh.
            </p>
            <button
              type="button"
              onClick={onReconnectWorkspace}
              className="px-4 py-2 rounded-lg bg-[var(--accent)] text-white text-xs font-medium cursor-pointer"
            >
              Reconnect Google Account
            </button>
          </div>
        ) : (
          <>
            <div className="relative max-w-md">
              <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={contactSearch}
                onChange={(e) => setContactSearch(e.target.value)}
                placeholder="Search contacts by name, email, or organization..."
                className="w-full rounded-lg border border-[var(--hairline-strong)] bg-[var(--surface)] pl-10 pr-4 py-2.5 text-sm text-[var(--ink)]"
              />
            </div>

            {contactsError && (
              <div role="alert" className="flex items-center justify-between gap-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-700 dark:text-amber-300">
                <span className="flex items-center gap-2"><AlertCircle className="w-4 h-4" />{contactsError}</span>
                <button type="button" onClick={onReconnectWorkspace} className="text-xs font-semibold underline cursor-pointer">
                  Reconnect
                </button>
              </div>
            )}

            {contactsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-20 rounded-xl border border-[var(--hairline)] bg-[var(--surface)] animate-pulse" />
                ))}
              </div>
            ) : filteredContacts.length === 0 ? (
              <div className="rounded-xl border border-[var(--hairline)] bg-[var(--surface)] p-10 text-center text-sm text-[var(--ink-muted)]">
                No Google Contacts matched your search.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredContacts.map((c) => (
                  <div
                    key={c.resourceName}
                    className="rounded-xl border border-[var(--hairline)] bg-[var(--surface)] p-4 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="font-medium text-sm text-[var(--ink)] truncate">{c.displayName}</p>
                      {c.email && <p className="text-xs text-[var(--ink-muted)] truncate">{c.email}</p>}
                      {c.organization && <p className="text-xs text-[var(--ink-secondary)] truncate">{c.organization}</p>}
                    </div>
                    {c.email && (
                      <button
                        type="button"
                        onClick={() => {
                          setReplyTarget({ to: c.email, subject: 'Following up — Yuvraj Yadav' });
                          setReplyBody(`Hi ${c.displayName},\n\n`);
                        }}
                        className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--hairline-strong)] hover:border-[var(--accent)] text-xs font-medium text-[var(--ink)] cursor-pointer"
                      >
                        <Mail className="w-3.5 h-3.5" /> Email
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  // Messages + Gmail Mode
  return (
    <div className="space-y-10">
      {/* Firestore Contact Form Submissions */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-[var(--ink)]">
              Contact Form Submissions ({messages.length})
            </h2>
            <p className="text-sm text-[var(--ink-muted)]">
              Stored privately in Firestore. Reply directly via Gmail or save senders to Google Contacts.
            </p>
          </div>
          <button
            type="button"
            onClick={onRefreshMessages}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--hairline-strong)] text-xs font-medium text-[var(--ink)] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>

        {messages.length === 0 ? (
          <div className="rounded-xl border border-[var(--hairline)] bg-[var(--surface)] p-10 text-center text-sm text-[var(--ink-muted)]">
            No inquiries received yet.
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className="rounded-xl border border-[var(--hairline)] bg-[var(--surface)] p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-display font-semibold text-base text-[var(--ink)]">{msg.subject}</p>
                    <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                      {msg.name} · {msg.email} · <span className="capitalize font-medium text-[var(--accent)]">{msg.status}</span>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label={`Status for ${msg.name}`}
                      value={msg.status}
                      onChange={(e) => handleStatusChange(msg, e.target.value as MessageStatus)}
                      className="rounded-lg border border-[var(--hairline-strong)] bg-[var(--canvas)] px-2.5 py-1.5 text-xs text-[var(--ink)]"
                    >
                      <option value="new">New</option>
                      <option value="read">Read</option>
                      <option value="replied">Replied</option>
                    </select>

                    <button
                      type="button"
                      disabled={!workspaceToken}
                      onClick={() => {
                        setReplyTarget({ to: msg.email, subject: `Re: ${msg.subject}`, messageId: msg.id });
                        setReplyBody(`Hi ${msg.name},\n\nThank you for reaching out!\n\nBest regards,\nYuvraj Yadav`);
                      }}
                      title={workspaceToken ? 'Reply via Gmail' : 'Reconnect Google to reply via Gmail'}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--accent)] disabled:opacity-45 text-white text-xs font-medium cursor-pointer"
                    >
                      <Send className="w-3 h-3" /> Reply via Gmail
                    </button>

                    <button
                      type="button"
                      disabled={!workspaceToken}
                      onClick={() =>
                        setSaveContactTarget({
                          name: msg.name,
                          email: msg.email,
                          notes: `Portfolio inquiry: ${msg.subject}`,
                        })
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--hairline-strong)] disabled:opacity-45 text-xs font-medium text-[var(--ink)] cursor-pointer"
                    >
                      <UserPlus className="w-3 h-3" /> Save Contact
                    </button>

                    <button
                      type="button"
                      aria-label={`Delete message from ${msg.name}`}
                      onClick={() => setDeleteTarget(msg)}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[var(--hairline)] hover:border-red-500/40 text-[var(--ink-muted)] hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-[var(--ink-secondary)] whitespace-pre-wrap leading-relaxed">
                  {msg.message}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Live Gmail Inbox */}
      <div className="pt-8 border-t border-[var(--hairline)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-[var(--ink)]">Recent Gmail Inbox</h3>
            <p className="text-xs text-[var(--ink-muted)]">Live messages fetched from your connected Gmail account.</p>
          </div>
          {workspaceToken ? (
            <button
              type="button"
              onClick={loadGmail}
              disabled={gmailLoading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--hairline-strong)] text-xs font-medium text-[var(--ink)] cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${gmailLoading ? 'animate-spin' : ''}`} />
              Refresh Inbox
            </button>
          ) : (
            <button
              type="button"
              onClick={onReconnectWorkspace}
              className="px-4 py-2 rounded-lg bg-[var(--accent)] text-white text-xs font-medium cursor-pointer"
            >
              Connect Gmail
            </button>
          )}
        </div>

        {!workspaceToken ? (
          <div className="rounded-xl border border-[var(--hairline)] bg-[var(--surface)] p-6 text-sm text-[var(--ink-muted)]">
            Reconnect your Google account to read inbox threads and send replies through Gmail.
          </div>
        ) : gmailError ? (
          <div role="alert" className="flex items-center justify-between gap-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-700 dark:text-amber-300">
            <span className="flex items-center gap-2"><AlertCircle className="w-4 h-4" />{gmailError}</span>
            <button type="button" onClick={onReconnectWorkspace} className="text-xs font-semibold underline cursor-pointer">
              Reconnect
            </button>
          </div>
        ) : gmailLoading ? (
          <div className="space-y-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-16 rounded-xl border border-[var(--hairline)] bg-[var(--surface)] animate-pulse" />
            ))}
          </div>
        ) : gmailList.length === 0 ? (
          <div className="rounded-xl border border-[var(--hairline)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--ink-muted)]">
            No inbox messages returned.
          </div>
        ) : (
          <div className="divide-y divide-[var(--hairline)] rounded-xl border border-[var(--hairline)] bg-[var(--surface)]">
            {gmailList.map((mail) => (
              <div key={mail.id} className="p-4 flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="font-medium text-sm text-[var(--ink)] truncate">{mail.subject}</p>
                  <p className="text-xs text-[var(--ink-muted)] truncate">{mail.from} · {mail.date}</p>
                  <p className="text-xs text-[var(--ink-secondary)] line-clamp-1">{mail.snippet}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const emailMatch = mail.from.match(/<([^>]+)>/) || [null, mail.from];
                    setReplyTarget({ to: emailMatch[1] || mail.from, subject: `Re: ${mail.subject}` });
                    setReplyBody('\n\nBest regards,\nYuvraj Yadav');
                  }}
                  className="shrink-0 px-3 py-1.5 rounded-lg border border-[var(--hairline-strong)] text-xs font-medium text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
                >
                  Reply
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Gmail Reply Composer & Confirmation Modal */}
      {replyTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-[var(--hairline-strong)] bg-[var(--surface)] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-[var(--ink)]">
                {confirmSend ? 'Confirm sending email' : 'Compose Gmail reply'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setReplyTarget(null);
                  setConfirmSend(false);
                }}
                aria-label="Close composer"
                className="text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {confirmSend ? (
              <div className="space-y-4 text-sm text-[var(--ink-secondary)]">
                <p>
                  Send this email from your connected Gmail account to{' '}
                  <strong className="text-[var(--ink)]">{replyTarget.to}</strong>?
                </p>
                <div className="rounded-lg border border-[var(--hairline)] bg-[var(--canvas)] p-3 text-xs space-y-1">
                  <p><strong className="text-[var(--ink)]">Subject:</strong> {replyTarget.subject}</p>
                  <p className="whitespace-pre-wrap text-[var(--ink-muted)] pt-1">{replyBody}</p>
                </div>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmSend(false)}
                    className="px-4 py-2 rounded-lg border border-[var(--hairline-strong)] text-xs font-medium text-[var(--ink)] cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={sending}
                    onClick={executeSendReply}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--accent)] text-white text-xs font-medium cursor-pointer"
                  >
                    {sending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                    Confirm &amp; Send
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-[var(--ink-muted)] mb-1">To</label>
                  <input
                    type="email"
                    value={replyTarget.to}
                    onChange={(e) => setReplyTarget({ ...replyTarget, to: e.target.value })}
                    className="w-full rounded-lg border border-[var(--hairline-strong)] bg-[var(--canvas)] px-3 py-2 text-sm text-[var(--ink)]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--ink-muted)] mb-1">Subject</label>
                  <input
                    type="text"
                    value={replyTarget.subject}
                    onChange={(e) => setReplyTarget({ ...replyTarget, subject: e.target.value })}
                    className="w-full rounded-lg border border-[var(--hairline-strong)] bg-[var(--canvas)] px-3 py-2 text-sm text-[var(--ink)]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--ink-muted)] mb-1">Message</label>
                  <textarea
                    rows={6}
                    value={replyBody}
                    onChange={(e) => setReplyBody(e.target.value)}
                    className="w-full rounded-lg border border-[var(--hairline-strong)] bg-[var(--canvas)] px-3 py-2 text-sm text-[var(--ink)]"
                  />
                </div>
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setReplyTarget(null)}
                    className="px-4 py-2 rounded-lg border border-[var(--hairline-strong)] text-xs font-medium text-[var(--ink)] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={!replyTarget.to || !replyBody.trim()}
                    onClick={() => setConfirmSend(true)}
                    className="px-4 py-2 rounded-lg bg-[var(--accent)] disabled:opacity-50 text-white text-xs font-medium cursor-pointer"
                  >
                    Review &amp; Send
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Confirm Save to Google Contacts */}
      {saveContactTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-[var(--hairline-strong)] bg-[var(--surface)] p-6 space-y-4">
            <h3 className="font-display text-lg font-semibold text-[var(--ink)]">Save to Google Contacts?</h3>
            <p className="text-sm text-[var(--ink-muted)]">
              Create a new contact for <strong className="text-[var(--ink)]">{saveContactTarget.name}</strong> ({saveContactTarget.email}) in your Google Contacts.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setSaveContactTarget(null)}
                className="px-4 py-2 rounded-lg border border-[var(--hairline-strong)] text-xs font-medium text-[var(--ink)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingContact}
                onClick={executeCreateContact}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--accent)] text-white text-xs font-medium cursor-pointer"
              >
                {savingContact && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Save Contact
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Message */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-[var(--hairline-strong)] bg-[var(--surface)] p-6 space-y-4">
            <h3 className="font-display text-lg font-semibold text-[var(--ink)]">Delete inquiry?</h3>
            <p className="text-sm text-[var(--ink-muted)]">
              Permanently remove the message from <strong className="text-[var(--ink)]">{deleteTarget.name}</strong>? This cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg border border-[var(--hairline-strong)] text-xs font-medium text-[var(--ink)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeDeleteMessage}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-medium cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
