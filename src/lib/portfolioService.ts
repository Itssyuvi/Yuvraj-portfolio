import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from './firebase.ts';
import { DEFAULT_PORTFOLIO } from '../data/defaultPortfolio.ts';
import type {
  ProfileConfig,
  ProjectItem,
  SkillItem,
  LearningUpdate,
  JourneyMilestone,
  EducationItem,
  CertificationItem,
  ContactMessage,
  MessageStatus,
  PortfolioSnapshot,
} from '../types/portfolio.ts';

export function sanitizeUrl(url?: string): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/src/assets/') ||
    trimmed.startsWith('/uploads/')
  ) {
    return trimmed;
  }
  return '';
}

export async function fetchPublicPortfolio(): Promise<PortfolioSnapshot> {
  const safeGetProfile = async (): Promise<ProfileConfig> => {
    try {
      const snap = await getDoc(doc(db, 'profile', 'main'));
      if (snap.exists()) {
        return { ...DEFAULT_PORTFOLIO.profile, ...(snap.data() as ProfileConfig) };
      }
      return DEFAULT_PORTFOLIO.profile;
    } catch {
      return DEFAULT_PORTFOLIO.profile;
    }
  };

  const safeList = async <T extends { id: string }>(
    colName: string,
    fallback: T[],
  ): Promise<T[]> => {
    try {
      const q = query(collection(db, colName), where('published', '==', true), limit(60));
      const snap = await getDocs(q);
      if (snap.empty) return fallback;
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<T, 'id'>) }) as T);
    } catch {
      return fallback;
    }
  };

  const [profile, projects, skills, learningUpdates, journey, education, certifications] =
    await Promise.all([
      safeGetProfile(),
      safeList<ProjectItem>('projects', DEFAULT_PORTFOLIO.projects),
      safeList<SkillItem>('skills', DEFAULT_PORTFOLIO.skills),
      safeList<LearningUpdate>('learningUpdates', DEFAULT_PORTFOLIO.learningUpdates),
      safeList<JourneyMilestone>('journey', DEFAULT_PORTFOLIO.journey),
      safeList<EducationItem>('education', DEFAULT_PORTFOLIO.education),
      safeList<CertificationItem>('certifications', DEFAULT_PORTFOLIO.certifications),
    ]);

  return {
    profile,
    projects: [...projects].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
    skills: [...skills].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
    learningUpdates: [...learningUpdates].sort((a, b) => b.date.localeCompare(a.date)),
    journey: [...journey].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
    education: [...education].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
    certifications: [...certifications].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
  };
}

export async function fetchAdminPortfolio(): Promise<
  PortfolioSnapshot & { messages: ContactMessage[] }
> {
  const listAll = async <T extends { id: string }>(colName: string): Promise<T[]> => {
    try {
      const snap = await getDocs(query(collection(db, colName), limit(100)));
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<T, 'id'>) }) as T);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, colName);
    }
  };

  let profile: ProfileConfig = DEFAULT_PORTFOLIO.profile;
  try {
    const snap = await getDoc(doc(db, 'profile', 'main'));
    if (snap.exists()) {
      profile = { ...DEFAULT_PORTFOLIO.profile, ...(snap.data() as ProfileConfig) };
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, 'profile/main');
  }

  const [projects, skills, learningUpdates, journey, education, certifications, messages] =
    await Promise.all([
      listAll<ProjectItem>('projects'),
      listAll<SkillItem>('skills'),
      listAll<LearningUpdate>('learningUpdates'),
      listAll<JourneyMilestone>('journey'),
      listAll<EducationItem>('education'),
      listAll<CertificationItem>('certifications'),
      listAll<ContactMessage>('contactMessages'),
    ]);

  return {
    profile,
    projects: projects.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
    skills: skills.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
    learningUpdates: learningUpdates.sort((a, b) => b.date.localeCompare(a.date)),
    journey: journey.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
    education: education.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
    certifications: certifications.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
    messages: messages.sort((a, b) => {
      const at = (a.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
      const bt = (b.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
      return bt - at;
    }),
  };
}

// Public contact submission (after server-side validation via /api/contact/validate)
export async function submitContactMessage(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<void> {
  try {
    await addDoc(collection(db, 'contactMessages'), {
      name: payload.name.trim().slice(0, 120),
      email: payload.email.trim().toLowerCase().slice(0, 180),
      subject: payload.subject.trim().slice(0, 180),
      message: payload.message.trim().slice(0, 4000),
      status: 'new',
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'contactMessages');
  }
}

export async function updateContactMessageStatus(
  id: string,
  status: MessageStatus,
  notes?: string,
): Promise<void> {
  try {
    const data: Record<string, unknown> = { status };
    if (notes !== undefined) data.notes = notes.slice(0, 1000);
    await updateDoc(doc(db, 'contactMessages', id), data);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `contactMessages/${id}`);
  }
}

export async function deleteContactMessage(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'contactMessages', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `contactMessages/${id}`);
  }
}

export async function saveProfileConfig(profile: ProfileConfig): Promise<void> {
  try {
    await setDoc(doc(db, 'profile', 'main'), {
      name: profile.name.trim().slice(0, 120),
      title: profile.title.trim().slice(0, 160),
      position: profile.position.trim().slice(0, 180),
      statusLabel: (profile.statusLabel ?? '').trim().slice(0, 100),
      heroHeading: profile.heroHeading.trim().slice(0, 160),
      heroSubheading: profile.heroSubheading.trim().slice(0, 280),
      intro: profile.intro.trim().slice(0, 1200),
      careerGoal: (profile.careerGoal ?? '').trim().slice(0, 600),
      aboutStory: (profile.aboutStory ?? '').trim().slice(0, 4000),
      frontendHighlight: (profile.frontendHighlight ?? '').trim().slice(0, 600),
      email: profile.email.trim().slice(0, 160),
      githubUrl: sanitizeUrl(profile.githubUrl).slice(0, 300),
      githubUsername: (profile.githubUsername ?? '').trim().slice(0, 80),
      linkedinUrl: sanitizeUrl(profile.linkedinUrl).slice(0, 400),
      leetcodeUrl: sanitizeUrl(profile.leetcodeUrl).slice(0, 300),
      leetcodeUsername: (profile.leetcodeUsername ?? '').trim().slice(0, 80),
      resumeUrl: sanitizeUrl(profile.resumeUrl).slice(0, 500),
      resumeFilename: (profile.resumeFilename ?? '').trim().slice(0, 160),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'profile/main');
  }
}

export async function saveProjectItem(
  item: Omit<ProjectItem, 'id' | 'createdAt' | 'updatedAt'>,
  id?: string,
): Promise<string> {
  const clean = {
    title: item.title.trim().slice(0, 120),
    category: item.category.trim().slice(0, 80),
    shortSummary: item.shortSummary.trim().slice(0, 400),
    problemStatement: (item.problemStatement ?? '').trim().slice(0, 1600),
    solution: (item.solution ?? '').trim().slice(0, 2000),
    datasetInfo: (item.datasetInfo ?? '').trim().slice(0, 300),
    highlights: (item.highlights ?? []).map((h) => h.trim()).filter(Boolean).slice(0, 10),
    technologies: (item.technologies ?? []).map((t) => t.trim()).filter(Boolean).slice(0, 16),
    imageUrl: sanitizeUrl(item.imageUrl).slice(0, 500),
    githubUrl: sanitizeUrl(item.githubUrl).slice(0, 400),
    liveDemoUrl: sanitizeUrl(item.liveDemoUrl).slice(0, 400),
    featured: Boolean(item.featured),
    published: Boolean(item.published),
    sortOrder: Number.isFinite(item.sortOrder) ? item.sortOrder : 10,
    updatedAt: serverTimestamp(),
  };
  try {
    if (id) {
      await updateDoc(doc(db, 'projects', id), clean);
      return id;
    }
    const created = await addDoc(collection(db, 'projects'), {
      ...clean,
      createdAt: serverTimestamp(),
    });
    return created.id;
  } catch (err) {
    handleFirestoreError(err, id ? OperationType.UPDATE : OperationType.CREATE, id ? `projects/${id}` : 'projects');
  }
}

export async function deleteDocById(colName: string, id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, colName, id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${colName}/${id}`);
  }
}

export async function saveSkillItem(
  item: Omit<SkillItem, 'id' | 'updatedAt'>,
  id?: string,
): Promise<string> {
  const clean = {
    name: item.name.trim().slice(0, 80),
    category: item.category,
    proficiency: item.proficiency,
    iconKey: (item.iconKey ?? '').trim().slice(0, 48),
    description: (item.description ?? '').trim().slice(0, 260),
    published: Boolean(item.published),
    sortOrder: Number.isFinite(item.sortOrder) ? item.sortOrder : 10,
    updatedAt: serverTimestamp(),
  };
  try {
    if (id) {
      await setDoc(doc(db, 'skills', id), clean);
      return id;
    }
    const created = await addDoc(collection(db, 'skills'), clean);
    return created.id;
  } catch (err) {
    handleFirestoreError(err, id ? OperationType.UPDATE : OperationType.CREATE, 'skills');
  }
}

export async function saveLearningUpdate(
  item: Omit<LearningUpdate, 'id' | 'createdAt' | 'updatedAt'>,
  id?: string,
): Promise<string> {
  const clean = {
    topic: item.topic.trim().slice(0, 120),
    date: /^\d{4}-\d{2}-\d{2}$/.test(item.date) ? item.date : new Date().toISOString().slice(0, 10),
    description: item.description.trim().slice(0, 800),
    category: item.category.trim().slice(0, 80),
    status: item.status,
    resourceUrl: sanitizeUrl(item.resourceUrl).slice(0, 400),
    imageUrl: sanitizeUrl(item.imageUrl).slice(0, 500),
    published: Boolean(item.published),
    updatedAt: serverTimestamp(),
  };
  try {
    if (id) {
      await updateDoc(doc(db, 'learningUpdates', id), clean);
      return id;
    }
    const created = await addDoc(collection(db, 'learningUpdates'), {
      ...clean,
      createdAt: serverTimestamp(),
    });
    return created.id;
  } catch (err) {
    handleFirestoreError(err, id ? OperationType.UPDATE : OperationType.CREATE, 'learningUpdates');
  }
}

export async function saveJourneyItem(
  item: Omit<JourneyMilestone, 'id' | 'updatedAt'>,
  id?: string,
): Promise<string> {
  const clean = {
    period: item.period.trim().slice(0, 60),
    title: item.title.trim().slice(0, 120),
    description: item.description.trim().slice(0, 800),
    focus: (item.focus ?? '').trim().slice(0, 120),
    published: Boolean(item.published),
    sortOrder: Number.isFinite(item.sortOrder) ? item.sortOrder : 10,
    updatedAt: serverTimestamp(),
  };
  try {
    if (id) {
      await setDoc(doc(db, 'journey', id), clean);
      return id;
    }
    const created = await addDoc(collection(db, 'journey'), clean);
    return created.id;
  } catch (err) {
    handleFirestoreError(err, id ? OperationType.UPDATE : OperationType.CREATE, 'journey');
  }
}

export async function saveEducationItem(
  item: Omit<EducationItem, 'id' | 'updatedAt'>,
  id?: string,
): Promise<string> {
  const clean = {
    degree: item.degree.trim().slice(0, 160),
    institution: (item.institution ?? '').trim().slice(0, 180),
    graduationYear: (item.graduationYear ?? '').trim().slice(0, 40),
    description: (item.description ?? '').trim().slice(0, 1000),
    coursework: (item.coursework ?? []).map((c) => c.trim()).filter(Boolean).slice(0, 20),
    achievements: (item.achievements ?? []).map((a) => a.trim()).filter(Boolean).slice(0, 12),
    published: Boolean(item.published),
    sortOrder: Number.isFinite(item.sortOrder) ? item.sortOrder : 1,
    updatedAt: serverTimestamp(),
  };
  try {
    if (id) {
      await setDoc(doc(db, 'education', id), clean);
      return id;
    }
    const created = await addDoc(collection(db, 'education'), clean);
    return created.id;
  } catch (err) {
    handleFirestoreError(err, id ? OperationType.UPDATE : OperationType.CREATE, 'education');
  }
}

export async function saveCertificationItem(
  item: Omit<CertificationItem, 'id' | 'updatedAt'>,
  id?: string,
): Promise<string> {
  const clean = {
    title: item.title.trim().slice(0, 160),
    issuer: (item.issuer ?? '').trim().slice(0, 140),
    issueDate: (item.issueDate ?? '').trim().slice(0, 40),
    credentialUrl: sanitizeUrl(item.credentialUrl).slice(0, 400),
    description: (item.description ?? '').trim().slice(0, 600),
    published: Boolean(item.published),
    sortOrder: Number.isFinite(item.sortOrder) ? item.sortOrder : 1,
    updatedAt: serverTimestamp(),
  };
  try {
    if (id) {
      await setDoc(doc(db, 'certifications', id), clean);
      return id;
    }
    const created = await addDoc(collection(db, 'certifications'), clean);
    return created.id;
  } catch (err) {
    handleFirestoreError(err, id ? OperationType.UPDATE : OperationType.CREATE, 'certifications');
  }
}

export async function seedDefaultPortfolioToFirestore(): Promise<void> {
  await saveProfileConfig(DEFAULT_PORTFOLIO.profile);

  await Promise.all(
    DEFAULT_PORTFOLIO.projects.map((p) =>
      setDoc(doc(db, 'projects', p.id), {
        title: p.title,
        category: p.category,
        shortSummary: p.shortSummary,
        problemStatement: p.problemStatement ?? '',
        solution: p.solution ?? '',
        datasetInfo: p.datasetInfo ?? '',
        highlights: p.highlights,
        technologies: p.technologies,
        imageUrl: p.imageUrl ?? '',
        githubUrl: p.githubUrl ?? '',
        liveDemoUrl: p.liveDemoUrl ?? '',
        featured: p.featured,
        published: p.published,
        sortOrder: p.sortOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }),
    ),
  );

  await Promise.all(
    DEFAULT_PORTFOLIO.skills.map((s) =>
      setDoc(doc(db, 'skills', s.id), {
        name: s.name,
        category: s.category,
        proficiency: s.proficiency,
        iconKey: s.iconKey ?? '',
        description: s.description ?? '',
        published: s.published,
        sortOrder: s.sortOrder,
        updatedAt: serverTimestamp(),
      }),
    ),
  );

  await Promise.all(
    DEFAULT_PORTFOLIO.learningUpdates.map((u) =>
      setDoc(doc(db, 'learningUpdates', u.id), {
        topic: u.topic,
        date: u.date,
        description: u.description,
        category: u.category,
        status: u.status,
        resourceUrl: u.resourceUrl ?? '',
        imageUrl: u.imageUrl ?? '',
        published: u.published,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }),
    ),
  );

  await Promise.all(
    DEFAULT_PORTFOLIO.journey.map((j) =>
      setDoc(doc(db, 'journey', j.id), {
        period: j.period,
        title: j.title,
        description: j.description,
        focus: j.focus ?? '',
        published: j.published,
        sortOrder: j.sortOrder,
        updatedAt: serverTimestamp(),
      }),
    ),
  );

  await Promise.all(
    DEFAULT_PORTFOLIO.education.map((e) =>
      setDoc(doc(db, 'education', e.id), {
        degree: e.degree,
        institution: e.institution ?? '',
        graduationYear: e.graduationYear ?? '',
        description: e.description ?? '',
        coursework: e.coursework,
        achievements: e.achievements,
        published: e.published,
        sortOrder: e.sortOrder,
        updatedAt: serverTimestamp(),
      }),
    ),
  );
}

export async function uploadAdminFile(file: File): Promise<{ url: string; filename: string }> {
  const user = auth.currentUser;
  if (!user) throw new Error('Please sign in as admin before uploading files.');
  const idToken = await user.getIdToken();

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });

  const res = await fetch('/api/upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      filename: file.name,
      mimeType: file.type,
      dataBase64: dataUrl,
    }),
  });
  const body = (await res.json()) as { url?: string; filename?: string; error?: string };
  if (!res.ok || !body.url) {
    throw new Error(body.error || 'Upload failed.');
  }
  return { url: body.url, filename: body.filename ?? file.name };
}
