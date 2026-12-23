import { useState } from 'react';
import { Plus, Trash2, Upload, Loader2, Save, Edit3, X } from 'lucide-react';
import {
  saveProfileConfig,
  saveProjectItem,
  saveSkillItem,
  saveLearningUpdate,
  saveEducationItem,
  saveCertificationItem,
  saveJourneyItem,
  deleteDocById,
  uploadAdminFile,
} from '../../lib/portfolioService.ts';
import { TechLogo, AVAILABLE_TECH_ICONS } from '../TechLogo.tsx';
import type {
  CertificationItem,
  EducationItem,
  JourneyMilestone,
  LearningStatus,
  LearningUpdate,
  LegacySkillCategory,
  ProfileConfig,
  ProjectItem,
  SkillCategory,
  SkillItem,
  SkillProficiency,
} from '../../types/portfolio.ts';

const INPUT_CLS =
  'w-full rounded-lg border border-[var(--hairline-strong)] bg-[var(--canvas)] px-3.5 py-2 text-sm text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]';

const SKILL_CATEGORIES: SkillCategory[] = [
  'Programming Languages',
  'AI & Machine Learning',
  'Generative AI',
  'Frontend Development',
  'Backend Development',
  'Developer Tools',
];

export function ProfileEditor({
  profile,
  onSaved,
  onNotice,
}: {
  profile: ProfileConfig;
  onSaved: () => void;
  onNotice: (m: string) => void;
}) {
  const [form, setForm] = useState<ProfileConfig>(profile);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleResumeUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await uploadAdminFile(file);
      setForm((prev) => ({ ...prev, resumeUrl: uploaded.url, resumeFilename: uploaded.filename }));
      onNotice('Resume uploaded. Click Save Profile to publish.');
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Resume upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveProfileConfig(form);
      onSaved();
      onNotice('Profile and resume settings saved.');
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-6">
      <h2 className="font-display text-xl font-semibold text-[var(--ink)]">Profile, About Me &amp; Resume</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-[var(--ink-muted)] mb-1">Full Name</label>
          <input className={INPUT_CLS} required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div>
          <label className="block text-xs text-[var(--ink-muted)] mb-1">Status Label</label>
          <input className={INPUT_CLS} value={form.statusLabel ?? ''} onChange={(e) => setForm({ ...form, statusLabel: e.target.value })} />
        </div>
        <div>
          <label className="block text-xs text-[var(--ink-muted)] mb-1">Professional Title</label>
          <input className={INPUT_CLS} required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </div>
        <div>
          <label className="block text-xs text-[var(--ink-muted)] mb-1">Current Position</label>
          <input className={INPUT_CLS} required value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs text-[var(--ink-muted)] mb-1">Hero Heading</label>
          <input className={INPUT_CLS} required value={form.heroHeading} onChange={(e) => setForm({ ...form, heroHeading: e.target.value })} />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs text-[var(--ink-muted)] mb-1">Hero Supporting Text</label>
          <input className={INPUT_CLS} required value={form.heroSubheading} onChange={(e) => setForm({ ...form, heroSubheading: e.target.value })} />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs text-[var(--ink-muted)] mb-1">Professional Introduction</label>
          <textarea className={INPUT_CLS} rows={3} required value={form.intro} onChange={(e) => setForm({ ...form, intro: e.target.value })} />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs text-[var(--ink-muted)] mb-1">About Me Story</label>
          <textarea className={INPUT_CLS} rows={4} value={form.aboutStory ?? ''} onChange={(e) => setForm({ ...form, aboutStory: e.target.value })} />
        </div>
        <div>
          <label className="block text-xs text-[var(--ink-muted)] mb-1">Career Goal</label>
          <textarea className={INPUT_CLS} rows={2} value={form.careerGoal ?? ''} onChange={(e) => setForm({ ...form, careerGoal: e.target.value })} />
        </div>
        <div>
          <label className="block text-xs text-[var(--ink-muted)] mb-1">Frontend Highlight</label>
          <textarea className={INPUT_CLS} rows={2} value={form.frontendHighlight ?? ''} onChange={(e) => setForm({ ...form, frontendHighlight: e.target.value })} />
        </div>
        <div>
          <label className="block text-xs text-[var(--ink-muted)] mb-1">Contact Email</label>
          <input className={INPUT_CLS} type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div>
          <label className="block text-xs text-[var(--ink-muted)] mb-1">GitHub Username</label>
          <input className={INPUT_CLS} value={form.githubUsername ?? ''} onChange={(e) => setForm({ ...form, githubUsername: e.target.value })} />
        </div>
        <div>
          <label className="block text-xs text-[var(--ink-muted)] mb-1">GitHub Profile URL</label>
          <input className={INPUT_CLS} value={form.githubUrl ?? ''} onChange={(e) => setForm({ ...form, githubUrl: e.target.value })} />
        </div>
        <div>
          <label className="block text-xs text-[var(--ink-muted)] mb-1">LinkedIn URL</label>
          <input className={INPUT_CLS} value={form.linkedinUrl ?? ''} onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })} />
        </div>
        <div>
          <label className="block text-xs text-[var(--ink-muted)] mb-1">LeetCode Username</label>
          <input className={INPUT_CLS} value={form.leetcodeUsername ?? ''} onChange={(e) => setForm({ ...form, leetcodeUsername: e.target.value })} />
        </div>
        <div>
          <label className="block text-xs text-[var(--ink-muted)] mb-1">LeetCode Profile URL</label>
          <input className={INPUT_CLS} value={form.leetcodeUrl ?? ''} onChange={(e) => setForm({ ...form, leetcodeUrl: e.target.value })} />
        </div>
      </div>

      <div className="pt-4 border-t border-[var(--hairline)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[var(--ink)]">Resume PDF</p>
            <p className="text-xs text-[var(--ink-muted)]">Upload a PDF (max 5 MB) or paste an HTTPS link.</p>
          </div>
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--hairline-strong)] hover:border-[var(--accent)] text-xs font-medium text-[var(--ink)] cursor-pointer">
            {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
            Upload Resume PDF
            <input type="file" accept="application/pdf" className="sr-only" onChange={(e) => handleResumeUpload(e.target.files?.[0])} />
          </label>
        </div>
        <input
          className={INPUT_CLS}
          placeholder="https://... or uploaded /uploads/... path"
          value={form.resumeUrl ?? ''}
          onChange={(e) => setForm({ ...form, resumeUrl: e.target.value })}
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--accent)] text-white text-sm font-medium cursor-pointer"
      >
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        Save Profile
      </button>
    </form>
  );
}

export function ProjectsEditor({
  projects,
  onSaved,
  onNotice,
}: {
  projects: ProjectItem[];
  onSaved: () => void;
  onNotice: (m: string) => void;
}) {
  const emptyProject = (): Omit<ProjectItem, 'id' | 'createdAt' | 'updatedAt'> => ({
    title: '',
    category: 'Machine Learning',
    shortSummary: '',
    problemStatement: '',
    solution: '',
    datasetInfo: '',
    highlights: [],
    technologies: [],
    imageUrl: '',
    githubUrl: '',
    liveDemoUrl: '',
    featured: false,
    published: true,
    sortOrder: projects.length + 1,
  });

  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Omit<ProjectItem, 'id' | 'createdAt' | 'updatedAt'> | null>(null);
  const [techText, setTechText] = useState('');
  const [highlightText, setHighlightText] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const openNew = () => {
    setEditingId(null);
    setDraft(emptyProject());
    setTechText('');
    setHighlightText('');
  };

  const openEdit = (p: ProjectItem) => {
    setEditingId(p.id);
    setDraft({
      title: p.title,
      category: p.category,
      shortSummary: p.shortSummary,
      problemStatement: p.problemStatement ?? '',
      solution: p.solution ?? '',
      datasetInfo: p.datasetInfo ?? '',
      highlights: p.highlights ?? [],
      technologies: p.technologies ?? [],
      imageUrl: p.imageUrl ?? '',
      githubUrl: p.githubUrl ?? '',
      liveDemoUrl: p.liveDemoUrl ?? '',
      featured: p.featured,
      published: p.published,
      sortOrder: p.sortOrder ?? 10,
    });
    setTechText((p.technologies ?? []).join(', '));
    setHighlightText((p.highlights ?? []).join('\n'));
  };

  const handleUploadImage = async (file: File | undefined) => {
    if (!file || !draft) return;
    setUploading(true);
    try {
      const up = await uploadAdminFile(file);
      setDraft({ ...draft, imageUrl: up.url });
      onNotice('Project image uploaded.');
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    setSaving(true);
    try {
      await saveProjectItem(
        {
          ...draft,
          technologies: techText.split(',').map((t) => t.trim()).filter(Boolean),
          highlights: highlightText.split('\n').map((h) => h.trim()).filter(Boolean),
        },
        editingId ?? undefined,
      );
      setDraft(null);
      setEditingId(null);
      onSaved();
      onNotice(editingId ? 'Project updated.' : 'Project created.');
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Failed to save project.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-xl font-semibold text-[var(--ink)]">Projects ({projects.length})</h2>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--accent)] text-white text-xs font-medium cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Project
        </button>
      </div>

      {draft && (
        <form onSubmit={handleSave} className="rounded-2xl border border-[var(--hairline-strong)] bg-[var(--surface)] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-[var(--ink)]">
              {editingId ? 'Edit Project' : 'New Project'}
            </h3>
            <button type="button" onClick={() => setDraft(null)} className="text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[var(--ink-muted)] mb-1">Title</label>
              <input className={INPUT_CLS} required value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs text-[var(--ink-muted)] mb-1">Category</label>
              <input className={INPUT_CLS} required value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs text-[var(--ink-muted)] mb-1">Short Summary</label>
              <textarea className={INPUT_CLS} rows={2} required value={draft.shortSummary} onChange={(e) => setDraft({ ...draft, shortSummary: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs text-[var(--ink-muted)] mb-1">Problem Statement</label>
              <textarea className={INPUT_CLS} rows={3} value={draft.problemStatement} onChange={(e) => setDraft({ ...draft, problemStatement: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs text-[var(--ink-muted)] mb-1">Solution</label>
              <textarea className={INPUT_CLS} rows={3} value={draft.solution} onChange={(e) => setDraft({ ...draft, solution: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs text-[var(--ink-muted)] mb-1">Technologies (comma separated)</label>
              <input className={INPUT_CLS} value={techText} onChange={(e) => setTechText(e.target.value)} />
            </div>
            <div>
              <label className="block text-xs text-[var(--ink-muted)] mb-1">Dataset Info</label>
              <input className={INPUT_CLS} value={draft.datasetInfo} onChange={(e) => setDraft({ ...draft, datasetInfo: e.target.value })} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs text-[var(--ink-muted)] mb-1">Key Highlights (one per line)</label>
              <textarea className={INPUT_CLS} rows={3} value={highlightText} onChange={(e) => setHighlightText(e.target.value)} />
            </div>
            <div>
              <label className="block text-xs text-[var(--ink-muted)] mb-1">GitHub Repo URL</label>
              <input className={INPUT_CLS} placeholder="https://github.com/..." value={draft.githubUrl} onChange={(e) => setDraft({ ...draft, githubUrl: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs text-[var(--ink-muted)] mb-1">Live Demo URL</label>
              <input className={INPUT_CLS} placeholder="https://..." value={draft.liveDemoUrl} onChange={(e) => setDraft({ ...draft, liveDemoUrl: e.target.value })} />
            </div>
            <div className="md:col-span-2 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs text-[var(--ink-muted)]">Project Image</label>
                <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)] cursor-pointer">
                  {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                  Upload Image
                  <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => handleUploadImage(e.target.files?.[0])} />
                </label>
              </div>
              <input className={INPUT_CLS} placeholder="/uploads/... or https://..." value={draft.imageUrl} onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })} />
            </div>
            <div className="flex items-center gap-5 text-xs text-[var(--ink)]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={draft.published} onChange={(e) => setDraft({ ...draft, published: e.target.checked })} />
                Published
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={draft.featured} onChange={(e) => setDraft({ ...draft, featured: e.target.checked })} />
                Featured
              </label>
            </div>
            <div>
              <label className="block text-xs text-[var(--ink-muted)] mb-1">Sort Order</label>
              <input type="number" className={INPUT_CLS} value={draft.sortOrder} onChange={(e) => setDraft({ ...draft, sortOrder: Number(e.target.value) })} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setDraft(null)} className="px-4 py-2 rounded-lg border border-[var(--hairline-strong)] text-xs font-medium text-[var(--ink)] cursor-pointer">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--accent)] text-white text-xs font-medium cursor-pointer">
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Save Project
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {projects.map((p) => (
          <div key={p.id} className="rounded-xl border border-[var(--hairline)] bg-[var(--surface)] p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="font-display font-semibold text-sm text-[var(--ink)]">{p.title}</p>
              <p className="text-xs text-[var(--ink-muted)]">
                {p.category} · {p.published ? 'Published' : 'Draft'} {p.featured ? '· Featured' : ''}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => openEdit(p)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--hairline-strong)] text-xs text-[var(--ink)] cursor-pointer">
                <Edit3 className="w-3.5 h-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={async () => {
                  await deleteDocById('projects', p.id);
                  onSaved();
                  onNotice(`Deleted "${p.title}".`);
                }}
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[var(--hairline)] text-[var(--ink-muted)] hover:text-red-400 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SkillsEditor({
  skills,
  onSaved,
  onNotice,
}: {
  skills: SkillItem[];
  onSaved: () => void;
  onNotice: (m: string) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<SkillCategory>('AI & Machine Learning');
  const [proficiency, setProficiency] = useState<SkillProficiency>('Practicing');
  const [iconKey, setIconKey] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setCategory('AI & Machine Learning');
    setProficiency('Practicing');
    setIconKey('');
    setDescription('');
  };

  const startEdit = (s: SkillItem) => {
    setEditingId(s.id);
    setName(s.name);
    const known = SKILL_CATEGORIES.includes(s.category as SkillCategory)
      ? (s.category as SkillCategory)
      : 'AI & Machine Learning';
    setCategory(known);
    setProficiency(s.proficiency);
    setIconKey(s.iconKey ?? '');
    setDescription(s.description ?? '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await saveSkillItem(
        {
          name,
          category,
          proficiency,
          iconKey,
          description,
          published: true,
          sortOrder: editingId
            ? skills.find((sk) => sk.id === editingId)?.sortOrder ?? skills.length + 1
            : skills.length + 1,
        },
        editingId ?? undefined,
      );
      onSaved();
      onNotice(editingId ? `Updated ${name}.` : `Added ${name}.`);
      resetForm();
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Failed to save skill.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-xl font-semibold text-[var(--ink)]">
          Technology Stack &amp; Logos ({skills.length})
        </h2>
        {editingId && (
          <button
            type="button"
            onClick={resetForm}
            className="text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
          >
            Cancel Edit
          </button>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-[var(--hairline)] bg-[var(--surface)] p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
      >
        <div className="md:col-span-3">
          <label className="block text-xs text-[var(--ink-muted)] mb-1">Technology Name</label>
          <input
            className={INPUT_CLS}
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. PyTorch"
          />
        </div>
        <div className="md:col-span-3">
          <label className="block text-xs text-[var(--ink-muted)] mb-1">Category</label>
          <select
            className={INPUT_CLS}
            value={category}
            onChange={(e) => setCategory(e.target.value as SkillCategory)}
          >
            {SKILL_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs text-[var(--ink-muted)] mb-1">Stage</label>
          <select
            className={INPUT_CLS}
            value={proficiency}
            onChange={(e) => setProficiency(e.target.value as SkillProficiency)}
          >
            <option value="Learned">Learned</option>
            <option value="Practicing">Practicing</option>
            <option value="Exploring">Exploring</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs text-[var(--ink-muted)] mb-1">Logo</label>
          <select
            className={INPUT_CLS}
            value={iconKey}
            onChange={(e) => setIconKey(e.target.value)}
          >
            <option value="">Auto-detect</option>
            {AVAILABLE_TECH_ICONS.map((opt) => (
              <option key={opt.key} value={opt.key}>{opt.label}</option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--accent)] text-white text-sm font-medium cursor-pointer h-[38px] disabled:opacity-60"
          >
            {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {editingId ? 'Save' : 'Add Skill'}
          </button>
        </div>

        <div className="md:col-span-10">
          <input
            className={INPUT_CLS}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short honest note about how you use it (optional)"
          />
        </div>
        <div className="md:col-span-2 flex items-center gap-2 text-xs text-[var(--ink-muted)] h-[38px]">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[var(--hairline)] bg-[var(--surface-elevated)] shrink-0">
            <TechLogo name={name || '?'} iconKey={iconKey || undefined} size="sm" />
          </span>
          <span className="truncate">Logo preview</span>
        </div>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {skills.map((s) => (
          <div
            key={s.id}
            className="rounded-xl border border-[var(--hairline)] bg-[var(--surface)] p-4 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[var(--hairline)] bg-[var(--surface-elevated)] shrink-0">
                <TechLogo name={s.name} iconKey={s.iconKey} size="sm" className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--ink)] truncate">{s.name}</p>
                <p className="text-xs text-[var(--ink-muted)] truncate">
                  {s.category as SkillCategory | LegacySkillCategory} · {s.proficiency}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => startEdit(s)}
                aria-label={`Edit ${s.name}`}
                className="inline-flex items-center justify-center w-7 h-7 rounded-md border border-[var(--hairline)] text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={async () => {
                  await deleteDocById('skills', s.id);
                  onSaved();
                  onNotice(`Removed ${s.name}.`);
                }}
                aria-label={`Delete ${s.name}`}
                className="inline-flex items-center justify-center w-7 h-7 rounded-md border border-[var(--hairline)] text-[var(--ink-muted)] hover:text-red-400 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function LearningEditor({
  updates,
  onSaved,
  onNotice,
}: {
  updates: LearningUpdate[];
  onSaved: () => void;
  onNotice: (m: string) => void;
}) {
  const [topic, setTopic] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [category, setCategory] = useState('Generative AI');
  const [status, setStatus] = useState<LearningStatus>('Studying');
  const [description, setDescription] = useState('');
  const [resourceUrl, setResourceUrl] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || !description.trim()) return;
    await saveLearningUpdate({
      topic,
      date,
      category,
      status,
      description,
      resourceUrl,
      imageUrl: '',
      published: true,
    });
    setTopic('');
    setDescription('');
    setResourceUrl('');
    onSaved();
    onNotice('Published learning update.');
  };

  return (
    <div className="space-y-6">
      <h2 className="font-display text-xl font-semibold text-[var(--ink)]">Learning Lab Updates ({updates.length})</h2>
      <form onSubmit={handleAdd} className="rounded-xl border border-[var(--hairline)] bg-[var(--surface)] p-5 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input className={INPUT_CLS} required placeholder="Topic learned or studying" value={topic} onChange={(e) => setTopic(e.target.value)} />
          <input className={INPUT_CLS} type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
          <input className={INPUT_CLS} placeholder="Category" value={category} onChange={(e) => setCategory(e.target.value)} />
          <select className={INPUT_CLS} value={status} onChange={(e) => setStatus(e.target.value as LearningStatus)}>
            <option value="Studying">Studying</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
        <textarea className={INPUT_CLS} rows={2} required placeholder="Short summary of what you explored..." value={description} onChange={(e) => setDescription(e.target.value)} />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <input className={`${INPUT_CLS} max-w-md`} placeholder="Optional resource URL (https://...)" value={resourceUrl} onChange={(e) => setResourceUrl(e.target.value)} />
          <button type="submit" className="px-4 py-2 rounded-lg bg-[var(--accent)] text-white text-sm font-medium cursor-pointer">
            Publish Update
          </button>
        </div>
      </form>

      <div className="divide-y divide-[var(--hairline)] rounded-xl border border-[var(--hairline)] bg-[var(--surface)]">
        {updates.map((u) => (
          <div key={u.id} className="p-4 flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[var(--ink)]">{u.topic}</p>
              <p className="text-xs text-[var(--ink-muted)]">{u.date} · {u.status} · {u.category}</p>
              <p className="text-xs text-[var(--ink-secondary)] mt-1">{u.description}</p>
            </div>
            <button
              type="button"
              onClick={async () => {
                await deleteDocById('learningUpdates', u.id);
                onSaved();
                onNotice('Deleted learning update.');
              }}
              className="text-[var(--ink-muted)] hover:text-red-400 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EducationCertsEditor({
  education,
  certifications,
  journey,
  onSaved,
  onNotice,
}: {
  education: EducationItem[];
  certifications: CertificationItem[];
  journey: JourneyMilestone[];
  onSaved: () => void;
  onNotice: (m: string) => void;
}) {
  const firstEdu = education[0];
  const [eduForm, setEduForm] = useState({
    degree: firstEdu?.degree ?? 'B.Tech in Computer Science Engineering',
    institution: firstEdu?.institution ?? '',
    graduationYear: firstEdu?.graduationYear ?? '',
    description: firstEdu?.description ?? '',
    courseworkText: (firstEdu?.coursework ?? []).join(', '),
    achievementsText: (firstEdu?.achievements ?? []).join('\n'),
  });
  const [certTitle, setCertTitle] = useState('');
  const [certIssuer, setCertIssuer] = useState('');
  const [certDate, setCertDate] = useState('');
  const [certUrl, setCertUrl] = useState('');
  const [jPeriod, setJPeriod] = useState('');
  const [jTitle, setJTitle] = useState('');
  const [jDesc, setJDesc] = useState('');

  const handleSaveEdu = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveEducationItem(
      {
        degree: eduForm.degree,
        institution: eduForm.institution,
        graduationYear: eduForm.graduationYear,
        description: eduForm.description,
        coursework: eduForm.courseworkText.split(',').map((s) => s.trim()).filter(Boolean),
        achievements: eduForm.achievementsText.split('\n').map((s) => s.trim()).filter(Boolean),
        published: true,
        sortOrder: 1,
      },
      firstEdu?.id ?? 'edu-btech',
    );
    onSaved();
    onNotice('Education record updated.');
  };

  const handleAddCert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certTitle.trim()) return;
    await saveCertificationItem({
      title: certTitle,
      issuer: certIssuer,
      issueDate: certDate,
      credentialUrl: certUrl,
      description: '',
      published: true,
      sortOrder: certifications.length + 1,
    });
    setCertTitle('');
    setCertIssuer('');
    setCertDate('');
    setCertUrl('');
    onSaved();
    onNotice('Certification added.');
  };

  const handleAddJourney = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jTitle.trim() || !jDesc.trim()) return;
    await saveJourneyItem({
      period: jPeriod || 'Milestone',
      title: jTitle,
      description: jDesc,
      focus: '',
      published: true,
      sortOrder: journey.length + 1,
    });
    setJPeriod('');
    setJTitle('');
    setJDesc('');
    onSaved();
    onNotice('Timeline milestone added.');
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSaveEdu} className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-6 space-y-4">
        <h2 className="font-display text-xl font-semibold text-[var(--ink)]">Education</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input className={INPUT_CLS} required placeholder="Degree" value={eduForm.degree} onChange={(e) => setEduForm({ ...eduForm, degree: e.target.value })} />
          <input className={INPUT_CLS} placeholder="Institution name" value={eduForm.institution} onChange={(e) => setEduForm({ ...eduForm, institution: e.target.value })} />
          <input className={INPUT_CLS} placeholder="Graduation year (e.g. 2027)" value={eduForm.graduationYear} onChange={(e) => setEduForm({ ...eduForm, graduationYear: e.target.value })} />
          <input className={INPUT_CLS} placeholder="Relevant coursework (comma separated)" value={eduForm.courseworkText} onChange={(e) => setEduForm({ ...eduForm, courseworkText: e.target.value })} />
          <textarea className={`${INPUT_CLS} md:col-span-2`} rows={2} placeholder="Short summary" value={eduForm.description} onChange={(e) => setEduForm({ ...eduForm, description: e.target.value })} />
          <textarea className={`${INPUT_CLS} md:col-span-2`} rows={2} placeholder="Academic achievements (one per line)" value={eduForm.achievementsText} onChange={(e) => setEduForm({ ...eduForm, achievementsText: e.target.value })} />
        </div>
        <button type="submit" className="px-4 py-2 rounded-lg bg-[var(--accent)] text-white text-sm font-medium cursor-pointer">
          Save Education
        </button>
      </form>

      <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-6 space-y-4">
        <h3 className="font-display text-lg font-semibold text-[var(--ink)]">Certifications ({certifications.length})</h3>
        <form onSubmit={handleAddCert} className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input className={INPUT_CLS} required placeholder="Certificate title" value={certTitle} onChange={(e) => setCertTitle(e.target.value)} />
          <input className={INPUT_CLS} placeholder="Issuer" value={certIssuer} onChange={(e) => setCertIssuer(e.target.value)} />
          <input className={INPUT_CLS} placeholder="Date / Year" value={certDate} onChange={(e) => setCertDate(e.target.value)} />
          <input className={INPUT_CLS} placeholder="Credential URL" value={certUrl} onChange={(e) => setCertUrl(e.target.value)} />
          <button type="submit" className="px-4 py-2 rounded-lg bg-[var(--accent)] text-white text-xs font-medium cursor-pointer md:w-fit">
            Add Certification
          </button>
        </form>
        {certifications.length > 0 && (
          <div className="divide-y divide-[var(--hairline)]">
            {certifications.map((c) => (
              <div key={c.id} className="py-3 flex items-center justify-between text-sm">
                <span>{c.title} <span className="text-xs text-[var(--ink-muted)]">{c.issuer && `· ${c.issuer}`}</span></span>
                <button type="button" onClick={async () => { await deleteDocById('certifications', c.id); onSaved(); }} className="text-[var(--ink-muted)] hover:text-red-400 cursor-pointer">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-6 space-y-4">
        <h3 className="font-display text-lg font-semibold text-[var(--ink)]">About Timeline Milestones ({journey.length})</h3>
        <form onSubmit={handleAddJourney} className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input className={INPUT_CLS} placeholder="Period (e.g. 2026)" value={jPeriod} onChange={(e) => setJPeriod(e.target.value)} />
          <input className={INPUT_CLS} required placeholder="Milestone title" value={jTitle} onChange={(e) => setJTitle(e.target.value)} />
          <input className={INPUT_CLS} required placeholder="Short description" value={jDesc} onChange={(e) => setJDesc(e.target.value)} />
          <button type="submit" className="px-4 py-2 rounded-lg bg-[var(--accent)] text-white text-xs font-medium cursor-pointer md:w-fit">
            Add Milestone
          </button>
        </form>
        <div className="divide-y divide-[var(--hairline)]">
          {journey.map((j) => (
            <div key={j.id} className="py-3 flex items-center justify-between text-sm">
              <span><strong className="font-mono text-xs text-[var(--accent)] mr-2">{j.period}</strong>{j.title}</span>
              <button type="button" onClick={async () => { await deleteDocById('journey', j.id); onSaved(); }} className="text-[var(--ink-muted)] hover:text-red-400 cursor-pointer">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
