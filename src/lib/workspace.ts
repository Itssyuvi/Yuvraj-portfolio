// Client-side Google Workspace API helpers (Gmail + People/Contacts)
// Access token is always passed explicitly from memory — never persisted in browser storage.

export interface GmailMessageSummary {
  id: string;
  threadId: string;
  subject: string;
  from: string;
  to: string;
  date: string;
  snippet: string;
}

export interface GoogleContactItem {
  resourceName: string;
  displayName: string;
  email: string;
  phone: string;
  organization: string;
  photoUrl: string;
}

function getHeader(
  headers: { name?: string; value?: string }[] | undefined,
  name: string,
): string {
  if (!headers) return '';
  const found = headers.find((h) => h.name?.toLowerCase() === name.toLowerCase());
  return found?.value ?? '';
}

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

export async function fetchRecentGmailMessages(
  accessToken: string,
  maxResults = 10,
): Promise<GmailMessageSummary[]> {
  const listRes = await fetch(
    `https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=${maxResults}&labelIds=INBOX`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    },
  );
  if (listRes.status === 401) {
    throw new Error('AUTH_EXPIRED');
  }
  if (!listRes.ok) {
    throw new Error('Unable to fetch Gmail messages right now.');
  }
  const listData = (await listRes.json()) as { messages?: { id: string; threadId: string }[] };
  const messages = listData.messages ?? [];
  if (messages.length === 0) return [];

  const details = await Promise.all(
    messages.map(async (m) => {
      const msgRes = await fetch(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(m.id)}?format=metadata&metadataHeaders=Subject&metadataHeaders=From&metadataHeaders=To&metadataHeaders=Date`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        },
      );
      if (!msgRes.ok) return null;
      const msg = (await msgRes.json()) as {
        id: string;
        threadId: string;
        snippet?: string;
        payload?: { headers?: { name?: string; value?: string }[] };
      };
      return {
        id: msg.id,
        threadId: msg.threadId,
        subject: getHeader(msg.payload?.headers, 'Subject') || '(No subject)',
        from: getHeader(msg.payload?.headers, 'From') || 'Unknown sender',
        to: getHeader(msg.payload?.headers, 'To'),
        date: getHeader(msg.payload?.headers, 'Date'),
        snippet: msg.snippet ?? '',
      } satisfies GmailMessageSummary;
    }),
  );

  return details.filter((d): d is GmailMessageSummary => d !== null);
}

export async function sendGmailReply(
  accessToken: string,
  params: { to: string; subject: string; body: string },
): Promise<string> {
  const safeTo = sanitizeHeaderValue(params.to);
  const safeSubject = sanitizeHeaderValue(params.subject);
  const mime = [
    `To: ${safeTo}`,
    `Subject: ${safeSubject}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset="UTF-8"',
    '',
    params.body,
  ].join('\r\n');

  const raw = toBase64Url(mime);
  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ raw }),
  });

  if (res.status === 401) {
    throw new Error('AUTH_EXPIRED');
  }
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(errText || 'Failed to send Gmail message.');
  }
  const data = (await res.json()) as { id?: string };
  return data.id ?? '';
}

export async function fetchGoogleContacts(
  accessToken: string,
  pageSize = 30,
): Promise<GoogleContactItem[]> {
  const res = await fetch(
    `https://people.googleapis.com/v1/people/me/connections?personFields=names,emailAddresses,phoneNumbers,organizations,photos&pageSize=${pageSize}&sortOrder=FIRST_NAME_ASCENDING`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    },
  );
  if (res.status === 401) {
    throw new Error('AUTH_EXPIRED');
  }
  if (!res.ok) {
    throw new Error('Unable to load Google Contacts right now.');
  }
  const data = (await res.json()) as {
    connections?: {
      resourceName?: string;
      names?: { displayName?: string }[];
      emailAddresses?: { value?: string }[];
      phoneNumbers?: { value?: string }[];
      organizations?: { name?: string; title?: string }[];
      photos?: { url?: string }[];
    }[];
  };

  return (data.connections ?? []).map((p) => {
    const org = p.organizations?.[0];
    return {
      resourceName: p.resourceName ?? '',
      displayName: p.names?.[0]?.displayName || p.emailAddresses?.[0]?.value || 'Unnamed contact',
      email: p.emailAddresses?.[0]?.value ?? '',
      phone: p.phoneNumbers?.[0]?.value ?? '',
      organization: org ? [org.title, org.name].filter(Boolean).join(' at ') : '',
      photoUrl: p.photos?.[0]?.url ?? '',
    };
  });
}

export async function createGoogleContact(
  accessToken: string,
  params: { givenName: string; email: string; notes?: string },
): Promise<GoogleContactItem> {
  const nameParts = params.givenName.trim().split(/\s+/);
  const firstName = nameParts[0] || params.givenName;
  const lastName = nameParts.slice(1).join(' ');

  const res = await fetch('https://people.googleapis.com/v1/people:createContact', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      names: [{ givenName: firstName, familyName: lastName }],
      emailAddresses: [{ value: params.email.trim() }],
      biographies: params.notes ? [{ value: params.notes.slice(0, 500) }] : undefined,
    }),
  });

  if (res.status === 401) {
    throw new Error('AUTH_EXPIRED');
  }
  if (!res.ok) {
    throw new Error('Failed to save contact to Google Contacts.');
  }
  const p = (await res.json()) as {
    resourceName?: string;
    names?: { displayName?: string }[];
    emailAddresses?: { value?: string }[];
  };

  return {
    resourceName: p.resourceName ?? '',
    displayName: p.names?.[0]?.displayName || params.givenName,
    email: p.emailAddresses?.[0]?.value || params.email,
    phone: '',
    organization: '',
    photoUrl: '',
  };
}
