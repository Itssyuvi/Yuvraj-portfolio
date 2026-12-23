import {
  siPython,
  siJavascript,
  siCplusplus,
  siHtml5,
  siCss,
  siNumpy,
  siPandas,
  siScikitlearn,
  siTensorflow,
  siPytorch,
  siJupyter,
  siLangchain,
  siHuggingface,
  siOllama,
  siReact,
  siVite,
  siTailwindcss,
  siFramer,
  siNodedotjs,
  siExpress,
  siFastapi,
  siMongodb,
  siMongoose,
  siGit,
  siGithub,
  siPostman,
  siGooglecolab,
  siDocker,
  siStreamlit,
  siTypescript,
  siLeetcode,
  type SimpleIcon,
} from 'simple-icons';

export interface TechBrandMeta {
  key: string;
  label: string;
  color: string;
  /** Higher-contrast tint when rendered on dark surfaces */
  darkColor?: string;
  /** Uses theme foreground (ink) instead of fixed black/dark-ink brand fill */
  monochrome?: boolean;
  icon?: SimpleIcon;
  customSvg?: 'matplotlib' | 'openai' | 'groq' | 'faiss' | 'vscode';
}

const BRAND_LIST: TechBrandMeta[] = [
  // Programming Languages
  { key: 'python', label: 'Python', color: '#3776AB', darkColor: '#4B8BBE', icon: siPython },
  { key: 'javascript', label: 'JavaScript', color: '#D4B106', darkColor: '#F7DF1E', icon: siJavascript },
  { key: 'cplusplus', label: 'C++', color: '#00599C', darkColor: '#3B82C4', icon: siCplusplus },
  { key: 'html5', label: 'HTML5', color: '#E34F26', darkColor: '#F16529', icon: siHtml5 },
  { key: 'css3', label: 'CSS3', color: '#663399', darkColor: '#9B6FD6', icon: siCss },
  { key: 'typescript', label: 'TypeScript', color: '#3178C6', darkColor: '#4F95E6', icon: siTypescript },

  // AI & Machine Learning
  { key: 'numpy', label: 'NumPy', color: '#013243', darkColor: '#4DABCF', icon: siNumpy },
  { key: 'pandas', label: 'Pandas', color: '#150458', darkColor: '#A78BFA', icon: siPandas },
  { key: 'matplotlib', label: 'Matplotlib', color: '#11557C', darkColor: '#38BDF8', customSvg: 'matplotlib' },
  { key: 'scikitlearn', label: 'Scikit-learn', color: '#F7931E', darkColor: '#F89939', icon: siScikitlearn },
  { key: 'tensorflow', label: 'TensorFlow', color: '#FF6F00', darkColor: '#FF8F33', icon: siTensorflow },
  { key: 'pytorch', label: 'PyTorch', color: '#EE4C2C', darkColor: '#F26444', icon: siPytorch },
  { key: 'jupyter', label: 'Jupyter Notebook', color: '#F37626', darkColor: '#F58A42', icon: siJupyter },

  // Generative AI
  { key: 'langchain', label: 'LangChain', color: '#1C6E8C', darkColor: '#7FC8FF', icon: siLangchain },
  { key: 'huggingface', label: 'Hugging Face', color: '#D99B00', darkColor: '#FFD21E', icon: siHuggingface },
  { key: 'openai', label: 'OpenAI', color: '#0F172A', monochrome: true, customSvg: 'openai' },
  { key: 'groq', label: 'Groq', color: '#F55036', darkColor: '#FF6B52', customSvg: 'groq' },
  { key: 'faiss', label: 'FAISS', color: '#0467DF', darkColor: '#3B94FF', customSvg: 'faiss' },
  { key: 'ollama', label: 'Ollama', color: '#111827', monochrome: true, icon: siOllama },

  // Frontend Development
  { key: 'react', label: 'React.js', color: '#087EA4', darkColor: '#61DAFB', icon: siReact },
  { key: 'vite', label: 'Vite', color: '#646CFF', darkColor: '#A78BFA', icon: siVite },
  { key: 'tailwindcss', label: 'Tailwind CSS', color: '#06B6D4', darkColor: '#38BDF8', icon: siTailwindcss },
  { key: 'framer', label: 'Framer Motion', color: '#0055FF', darkColor: '#60A5FA', icon: siFramer },

  // Backend Development
  { key: 'nodejs', label: 'Node.js', color: '#3C873A', darkColor: '#5FA04E', icon: siNodedotjs },
  { key: 'express', label: 'Express.js', color: '#0A0A0A', monochrome: true, icon: siExpress },
  { key: 'fastapi', label: 'FastAPI', color: '#009688', darkColor: '#2DD4BF', icon: siFastapi },
  { key: 'mongodb', label: 'MongoDB', color: '#47A248', darkColor: '#58C458', icon: siMongodb },
  { key: 'mongoose', label: 'Mongoose', color: '#880000', darkColor: '#E05252', icon: siMongoose },
  { key: 'streamlit', label: 'Streamlit', color: '#FF4B4B', darkColor: '#FF6B6B', icon: siStreamlit },

  // Developer Tools
  { key: 'git', label: 'Git', color: '#F03C2E', darkColor: '#F35648', icon: siGit },
  { key: 'github', label: 'GitHub', color: '#181717', monochrome: true, icon: siGithub },
  { key: 'vscode', label: 'VS Code', color: '#007ACC', darkColor: '#38A5F5', customSvg: 'vscode' },
  { key: 'postman', label: 'Postman', color: '#FF6C37', darkColor: '#FF8457', icon: siPostman },
  { key: 'googlecolab', label: 'Google Colab', color: '#D98E00', darkColor: '#F9AB00', icon: siGooglecolab },
  { key: 'docker', label: 'Docker', color: '#2496ED', darkColor: '#4BAEFF', icon: siDocker },
  { key: 'leetcode', label: 'LeetCode', color: '#D98200', darkColor: '#FFA116', icon: siLeetcode },
];

const BRAND_BY_KEY = new Map<string, TechBrandMeta>(BRAND_LIST.map((b) => [b.key, b]));

const ALIASES: Record<string, string> = {
  python: 'python',
  js: 'javascript',
  javascript: 'javascript',
  cpp: 'cplusplus',
  'c++': 'cplusplus',
  cplusplus: 'cplusplus',
  html: 'html5',
  html5: 'html5',
  css: 'css3',
  css3: 'css3',
  ts: 'typescript',
  typescript: 'typescript',
  numpy: 'numpy',
  pandas: 'pandas',
  matplotlib: 'matplotlib',
  scikitlearn: 'scikitlearn',
  sklearn: 'scikitlearn',
  tensorflow: 'tensorflow',
  pytorch: 'pytorch',
  jupyter: 'jupyter',
  jupyternotebook: 'jupyter',
  langchain: 'langchain',
  huggingface: 'huggingface',
  hf: 'huggingface',
  openai: 'openai',
  groq: 'groq',
  groqllm: 'groq',
  faiss: 'faiss',
  ollama: 'ollama',
  react: 'react',
  reactjs: 'react',
  vite: 'vite',
  vitejs: 'vite',
  tailwind: 'tailwindcss',
  tailwindcss: 'tailwindcss',
  framer: 'framer',
  framermotion: 'framer',
  motion: 'framer',
  node: 'nodejs',
  nodejs: 'nodejs',
  express: 'express',
  expressjs: 'express',
  fastapi: 'fastapi',
  mongo: 'mongodb',
  mongodb: 'mongodb',
  mongoose: 'mongoose',
  streamlit: 'streamlit',
  git: 'git',
  github: 'github',
  vscode: 'vscode',
  visualstudiocode: 'vscode',
  postman: 'postman',
  colab: 'googlecolab',
  googlecolab: 'googlecolab',
  docker: 'docker',
  leetcode: 'leetcode',
};

function normalize(input: string): string {
  return input.toLowerCase().replace(/[^a-z0-9+]/g, '');
}

export function resolveTechBrand(name: string, explicitKey?: string): TechBrandMeta | null {
  if (explicitKey) {
    const byExplicit = BRAND_BY_KEY.get(explicitKey.toLowerCase().trim());
    if (byExplicit) return byExplicit;
  }
  const n = normalize(name);
  const aliasKey = ALIASES[n] || n;
  return BRAND_BY_KEY.get(aliasKey) ?? null;
}

export const AVAILABLE_TECH_ICONS = BRAND_LIST.map((b) => ({
  key: b.key,
  label: b.label,
}));

function CustomBrandSvg({ kind, className }: { kind: NonNullable<TechBrandMeta['customSvg']>; className: string }) {
  if (kind === 'vscode') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path d="M17.5 2.2 9.4 9.8 4.4 6 2.5 7.1v9.8L4.4 18l5-3.8 8.1 7.6 4-1.9V4.1l-4-1.9Z" fill="#0065A9" />
        <path d="M17.5 2.2 9.4 9.8l3.7 3.4 4.4-3.3V2.2Z" fill="#007ACC" />
        <path d="M17.5 21.8 9.4 14.2l3.7-3.4 4.4 3.3v7.7Z" fill="#007ACC" />
        <path d="M17.5 2.2 21.5 4.1v15.8l-4 1.9V2.2Z" fill="#1F9CF0" />
        <path d="M4.4 6 9.4 9.8 4.4 18 2.5 16.9V7.1L4.4 6Z" fill="#007ACC" opacity="0.9" />
      </svg>
    );
  }
  if (kind === 'matplotlib') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <circle cx="12" cy="12" r="10" stroke="#11557C" strokeWidth="1.2" fill="rgba(17,85,124,0.08)" />
        <circle cx="12" cy="12" r="6.5" stroke="#11557C" strokeWidth="0.8" opacity="0.6" />
        <circle cx="12" cy="12" r="3" stroke="#11557C" strokeWidth="0.8" opacity="0.45" />
        <path d="M12 12 L12 3.2 A8.8 8.8 0 0 1 17.5 5.1 Z" fill="#1E88E5" opacity="0.88" />
        <path d="M12 12 L19.8 9.5 A8.2 8.2 0 0 1 18.8 16.5 Z" fill="#43A047" opacity="0.88" />
        <path d="M12 12 L15 19.3 A7.9 7.9 0 0 1 8.5 19.2 Z" fill="#F57F17" opacity="0.9" />
        <path d="M12 12 L6.5 15.6 A6.6 6.6 0 0 1 5.6 9.8 Z" fill="#E53935" opacity="0.88" />
        <path d="M12 12 L8.3 6.9 A6.2 6.2 0 0 1 11.4 5.8 Z" fill="#8E24AA" opacity="0.88" />
      </svg>
    );
  }
  if (kind === 'openai') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681zm1.097-2.365 2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z" />
      </svg>
    );
  }
  if (kind === 'groq') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M12 2.5C6.75 2.5 2.5 6.75 2.5 12S6.75 21.5 12 21.5c4.65 0 8.53-3.34 9.34-7.75h-3.1A6.5 6.5 0 1 1 12 5.5c2.2 0 4.14 1.1 5.31 2.77l2.54-1.75A9.47 9.47 0 0 0 12 2.5Z"
          fill="#F55036"
        />
        <path d="M12 10.5h9.5v3H12v-3Z" fill="#F55036" />
      </svg>
    );
  }
  // FAISS vector similarity index mark (Meta AI blue)
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="6" cy="7" r="2.2" fill="#0467DF" />
      <circle cx="18" cy="7" r="2.2" fill="#3B94FF" />
      <circle cx="12" cy="12" r="2.6" fill="#0467DF" />
      <circle cx="6" cy="17.5" r="2.2" fill="#3B94FF" />
      <circle cx="18" cy="17.5" r="2.2" fill="#0467DF" />
      <path d="M7.8 8.3 10.2 10.4M16.2 8.3 13.8 10.4M7.8 16.2 10.2 13.7M16.2 16.2 13.8 13.7M8.2 7h7.6M8.2 17.5h7.6" stroke="#3B94FF" strokeWidth="1.4" strokeLinecap="round" opacity="0.8" />
    </svg>
  );
}

interface TechLogoProps {
  name: string;
  iconKey?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-4 h-4',
  md: 'w-7 h-7',
  lg: 'w-8 h-8',
};

/**
 * Renders the crisp official transparent SVG logo for a technology/language.
 * Automatically adapts monochrome brand marks for dark/light theme readability
 * and falls back gracefully to a styled monogram if an unknown skill is added.
 */
export function TechLogo({ name, iconKey, size = 'md', className = '' }: TechLogoProps) {
  const brand = resolveTechBrand(name, iconKey);
  const sz = SIZE_MAP[size];

  if (!brand) {
    const initials = name
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    return (
      <span
        aria-hidden="true"
        className={`inline-flex items-center justify-center rounded-md bg-[var(--accent)]/12 text-[var(--accent)] font-mono font-semibold text-xs ${sz} ${className}`}
      >
        {initials || '?'}
      </span>
    );
  }

  if (brand.customSvg) {
    return (
      <CustomBrandSvg
        kind={brand.customSvg}
        className={`${sz} ${brand.monochrome ? 'text-slate-900 dark:text-slate-100' : ''} ${className}`}
      />
    );
  }

  if (brand.icon) {
    return (
      <svg
        role="img"
        aria-label={brand.label}
        viewBox="0 0 24 24"
        fill="currentColor"
        style={
          brand.monochrome
            ? undefined
            : ({
                '--logo-light': brand.color,
                '--logo-dark': brand.darkColor || brand.color,
              } as React.CSSProperties)
        }
        className={`${sz} ${
          brand.monochrome
            ? 'text-slate-900 dark:text-slate-100'
            : 'text-[var(--logo-light)] dark:text-[var(--logo-dark)]'
        } ${className}`}
      >
        <path d={brand.icon.path} />
      </svg>
    );
  }

  return null;
}

export function getTechGlowColor(name: string, iconKey?: string): string {
  const brand = resolveTechBrand(name, iconKey);
  if (!brand) return 'rgba(59, 130, 246, 0.35)';
  if (brand.monochrome) return 'rgba(148, 163, 184, 0.36)';
  return brand.darkColor || brand.color;
}
