import { AnimationIdea, AnimationMedium, AspectRatio, FrameMotif, FrameRate, ProductionStage } from '../types/idea';
import { SEED_IDEAS } from '../data/seedIdeas';

const STORAGE_KEY = 'cel_and_frame_ideas_v1';

export function loadIdeas(): AnimationIdea[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return SEED_IDEAS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return SEED_IDEAS;
    }
    return parsed.filter(isValidIdeaShape);
  } catch {
    return SEED_IDEAS;
  }
}

export function saveIdeas(ideas: AnimationIdea[]): { ok: boolean; error?: string } {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ideas));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Browser storage is full. Try removing or using a smaller cover image.',
    };
  }
}

export function resetToSeedIdeas(): AnimationIdea[] {
  saveIdeas(SEED_IDEAS);
  return SEED_IDEAS;
}

function isValidIdeaShape(item: unknown): item is AnimationIdea {
  if (!item || typeof item !== 'object') return false;
  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.title === 'string' &&
    typeof candidate.logline === 'string' &&
    Array.isArray(candidate.palette) &&
    Array.isArray(candidate.beats)
  );
}

export function formatShortDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Undated';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function ideaToMarkdown(idea: AnimationIdea): string {
  const lines: string[] = [
    `# ${idea.title}`,
    '',
    `**Medium:** ${idea.medium}  `,
    `**Stage:** ${idea.stage}  `,
    `**Runtime:** ${idea.duration}  `,
    `**Frame Rate:** ${idea.frameRate}  `,
    `**Aspect Ratio:** ${idea.aspectRatio}  `,
    `**Posted:** ${formatShortDate(idea.createdAt)}`,
    '',
    '## Logline',
    idea.logline,
    '',
  ];

  if (idea.synopsis.trim()) {
    lines.push('## Synopsis', idea.synopsis.trim(), '');
  }

  if (idea.visualDirection.trim()) {
    lines.push('## Visual Direction', idea.visualDirection.trim(), '');
  }

  if (idea.palette.length > 0) {
    lines.push('## Color Script', idea.palette.join('  ·  '), '');
  }

  if (idea.tags.length > 0) {
    lines.push('## Tags', idea.tags.join(', '), '');
  }

  if (idea.beats.length > 0) {
    lines.push('## Story Beats');
    idea.beats.forEach((beat, index) => {
      const box = beat.completed ? '[x]' : '[ ]';
      lines.push(`- ${box} **${index + 1}. ${beat.title}**${beat.note ? ` — ${beat.note}` : ''}`);
    });
    lines.push('');
  }

  return lines.join('\n');
}

export function triggerFileDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function sanitizeImportedIdeas(rawText: string): AnimationIdea[] {
  const parsed = JSON.parse(rawText);
  if (!Array.isArray(parsed)) {
    throw new Error('Backup file must contain a JSON array of animation ideas.');
  }

  const validMediums = new Set<string>(Object.values(AnimationMedium));
  const validStages = new Set<string>(Object.values(ProductionStage));
  const validRates = new Set<string>(['12 fps', '15 fps', '24 fps', '30 fps', '60 fps']);
  const validAspects = new Set<string>(['16:9', '2.39:1', '4:3', '1:1', '9:16']);
  const validMotifs = new Set<string>(['horizon', 'arches', 'aperture', 'grid', 'waves']);

  const cleaned: AnimationIdea[] = [];
  for (const item of parsed) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const title = typeof obj.title === 'string' ? obj.title.trim() : '';
    const logline = typeof obj.logline === 'string' ? obj.logline.trim() : '';
    if (!title || !logline) continue;

    const medium = validMediums.has(String(obj.medium))
      ? (obj.medium as AnimationMedium)
      : AnimationMedium.HandDrawn2D;
    const stage = validStages.has(String(obj.stage))
      ? (obj.stage as ProductionStage)
      : ProductionStage.Spark;
    const frameRate = validRates.has(String(obj.frameRate))
      ? (obj.frameRate as FrameRate)
      : '24 fps';
    const aspectRatio = validAspects.has(String(obj.aspectRatio))
      ? (obj.aspectRatio as AspectRatio)
      : '16:9';
    const frameMotif = validMotifs.has(String(obj.frameMotif))
      ? (obj.frameMotif as FrameMotif)
      : 'horizon';

    cleaned.push({
      id: typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim() : generateId('idea'),
      title,
      logline,
      synopsis: typeof obj.synopsis === 'string' ? obj.synopsis : '',
      visualDirection: typeof obj.visualDirection === 'string' ? obj.visualDirection : '',
      medium,
      stage,
      duration: typeof obj.duration === 'string' && obj.duration.trim() ? obj.duration.trim() : '02:00',
      frameRate,
      aspectRatio,
      tags: Array.isArray(obj.tags) ? obj.tags.filter((t): t is string => typeof t === 'string').slice(0, 12) : [],
      palette: Array.isArray(obj.palette) && obj.palette.length > 0
        ? obj.palette.filter((c): c is string => typeof c === 'string').slice(0, 6)
        : ['#1E293B', '#2563EB', '#E2E8F0', '#D97706'],
      coverImage: typeof obj.coverImage === 'string' && obj.coverImage.trim() ? obj.coverImage : undefined,
      frameMotif,
      beats: Array.isArray(obj.beats)
        ? obj.beats
            .filter((b): b is Record<string, unknown> => Boolean(b && typeof b === 'object'))
            .map((b) => ({
              id: typeof b.id === 'string' ? b.id : generateId('beat'),
              title: typeof b.title === 'string' ? b.title : 'Untitled beat',
              note: typeof b.note === 'string' ? b.note : '',
              completed: Boolean(b.completed),
            }))
        : [],
      notes: Array.isArray(obj.notes)
        ? obj.notes
            .filter((n): n is Record<string, unknown> => Boolean(n && typeof n === 'object'))
            .map((n) => ({
              id: typeof n.id === 'string' ? n.id : generateId('note'),
              author: typeof n.author === 'string' && n.author.trim() ? n.author.trim() : 'Nimalane',
              text: typeof n.text === 'string' ? n.text : '',
              createdAt: typeof n.createdAt === 'string' ? n.createdAt : new Date().toISOString(),
            }))
            .filter((n) => n.text.trim().length > 0)
        : [],
      likes: typeof obj.likes === 'number' && Number.isFinite(obj.likes) ? Math.max(0, Math.floor(obj.likes)) : 0,
      bookmarked: Boolean(obj.bookmarked),
      createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : new Date().toISOString(),
      updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString(),
    });
  }

  if (cleaned.length === 0) {
    throw new Error('No valid animation ideas were found in this file.');
  }

  return cleaned;
}

/**
 * Downscales uploaded cover artwork to keep localStorage fast and comfortably under browser quota.
 */
export function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please choose a valid image file (PNG, JPG, or WebP).'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Could not decode the selected image.'));
      img.onload = () => {
        const maxWidth = 1200;
        const maxHeight = 900;
        let { width, height } = img;
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable for resizing.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
