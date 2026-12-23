import { useState, useRef } from 'react';
import { Upload, Film, Loader2, AlertCircle, X, Download } from 'lucide-react';

interface VideoStudioPanelProps {
  compact?: boolean;
}

export function VideoStudioPanel({ compact = false }: VideoStudioPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [imageBase64, setImageBase64] = useState<string>('');
  const [mimeType, setMimeType] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/jpeg');
  const [fileName, setFileName] = useState('');
  const [prompt, setPrompt] = useState('Slow cinematic camera push-in with subtle light reflections and gentle atmospheric motion.');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [videoUrl, setVideoUrl] = useState('');

  const handleFileChange = (file: File | undefined) => {
    if (!file) return;
    setError('');
    setVideoUrl('');
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setError('Please upload a PNG, JPEG, or WebP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be smaller than 5 MB.');
      return;
    }
    setMimeType(file.type as 'image/png' | 'image/jpeg' | 'image/webp');
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result);
      setPreviewUrl(result);
      setImageBase64(result);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageBase64) {
      setError('Upload a photo first to animate into video.');
      return;
    }
    if (prompt.trim().length < 3) {
      setError('Enter a short motion description.');
      return;
    }
    setLoading(true);
    setError('');
    setVideoUrl('');

    try {
      const res = await fetch('/api/animate-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64,
          mimeType,
          prompt: prompt.trim(),
          aspectRatio,
        }),
      });
      const body = (await res.json()) as { videoUrl?: string; error?: string };
      if (!res.ok || !body.videoUrl) {
        setError(body.error || 'Unable to generate video right now.');
        return;
      }
      setVideoUrl(body.videoUrl);
    } catch {
      setError('Network error while generating video. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={compact ? '' : 'rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-6 lg:p-8'}>
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-6 border-b border-[var(--hairline)]">
        <div>
          <h3 className="font-display text-xl font-semibold text-[var(--ink)] tracking-tight">
            Image-to-Video Studio
          </h3>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">
            Upload a project still or photo and generate a short animated video in 16:9 or 9:16 format.
          </p>
        </div>
        <span className="font-mono text-xs text-[var(--ink-muted)]">
          gemini-omni-1.2-flash
        </span>
      </div>

      <form onSubmit={handleGenerate} className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-[var(--ink)] mb-2">
              Source photo
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => handleFileChange(e.target.files?.[0])}
              className="sr-only"
            />
            {previewUrl ? (
              <div className="relative rounded-xl overflow-hidden border border-[var(--hairline-strong)] bg-black/20">
                <img
                  src={previewUrl}
                  alt="Uploaded source frame preview"
                  className="w-full max-h-60 object-contain"
                />
                <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[var(--surface-elevated)] border-t border-[var(--hairline)] text-xs text-[var(--ink-muted)]">
                  <span className="truncate">{fileName}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewUrl('');
                      setImageBase64('');
                      setFileName('');
                      setVideoUrl('');
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="inline-flex items-center gap-1 text-[var(--ink)] hover:text-red-400 transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> Remove
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-10 px-6 rounded-xl border border-dashed border-[var(--hairline-strong)] hover:border-[var(--accent)] bg-[var(--surface-elevated)]/60 flex flex-col items-center justify-center gap-2 text-center transition-colors cursor-pointer"
              >
                <Upload className="w-6 h-6 text-[var(--accent)]" aria-hidden="true" />
                <span className="text-sm font-medium text-[var(--ink)]">Choose a photo to animate</span>
                <span className="text-xs text-[var(--ink-muted)]">PNG, JPEG, or WebP · Max 5 MB</span>
              </button>
            )}
          </div>

          <div>
            <label htmlFor="video-motion-prompt" className="block text-sm font-medium text-[var(--ink)] mb-2">
              Motion prompt
            </label>
            <textarea
              id="video-motion-prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={3}
              maxLength={600}
              placeholder="Describe the camera movement and scene motion..."
              className="w-full rounded-xl border border-[var(--hairline-strong)] bg-[var(--canvas)] px-4 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            />
          </div>

          <div>
            <span className="block text-sm font-medium text-[var(--ink)] mb-2">Aspect ratio</span>
            <div className="inline-flex p-1 rounded-lg bg-[var(--surface-elevated)] border border-[var(--hairline)]">
              {(['16:9', '9:16'] as const).map((ratio) => (
                <button
                  key={ratio}
                  type="button"
                  onClick={() => setAspectRatio(ratio)}
                  className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    aspectRatio === ratio
                      ? 'bg-[var(--accent)] text-white'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {ratio === '16:9' ? '16:9 Landscape' : '9:16 Portrait'}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !imageBase64}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-50 text-white text-sm font-medium transition-colors cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating video...
              </>
            ) : (
              <>
                <Film className="w-4 h-4" />
                Generate video
              </>
            )}
          </button>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-700 dark:text-amber-300"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <p className="leading-relaxed">{error}</p>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-[var(--hairline)] bg-[var(--surface-elevated)]/60 p-6 flex flex-col items-center justify-center min-h-[280px]">
          {videoUrl ? (
            <div className="w-full space-y-4">
              <video
                src={videoUrl}
                controls
                playsInline
                className={`w-full rounded-lg bg-black ${aspectRatio === '9:16' ? 'max-h-[420px] mx-auto w-auto' : 'aspect-video'}`}
              />
              <a
                href={videoUrl}
                download={`animated-${aspectRatio.replace(':', 'x')}.mp4`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--hairline-strong)] bg-[var(--surface)] text-sm font-medium text-[var(--ink)] hover:border-[var(--accent)] transition-colors"
              >
                <Download className="w-4 h-4" /> Download MP4
              </a>
            </div>
          ) : (
            <div className="text-center max-w-xs space-y-2">
              <Film className="w-8 h-8 mx-auto text-[var(--ink-muted)]" aria-hidden="true" />
              <p className="text-sm font-medium text-[var(--ink)]">
                {loading ? 'Rendering your video clip...' : 'Generated video preview'}
              </p>
              <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                {loading
                  ? 'This can take up to a minute while the model synthesizes motion frames.'
                  : 'Your animated MP4 output will appear here once generation finishes.'}
              </p>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
