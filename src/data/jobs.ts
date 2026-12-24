// The short list on the home page, and what to offer when someone opens a file there.
// Written as the job a person wants done, not as the name of a tool.
import { TOOLS, type Cat, type Tool } from './tools';

export type Job = { slug: string; label: string; /** Only shown to visitors in India, or only outside it. */ only?: 'in' | 'world' };
/** A home job opens a tool, or a type of tool when there is a choice to make first, such as the country. */
export type HomeJob = Omit<Job, 'slug'> & ({ slug: string } | { cat: Cat });
export const HOME_JOBS: HomeJob[] = [
  { slug: 'pdf-compressor', label: 'Make a PDF smaller' },
  { slug: 'image-compressor', label: 'Make a photo smaller' },
  { slug: 'jpg-to-pdf', label: 'Turn photos into a PDF' },
  { slug: 'merge-pdf', label: 'Join PDFs into one', only: 'world' },
  { slug: 'youtube-transcript-generator', label: 'Get the text of a YouTube video' },
  { slug: 'gst-invoice-generator', label: 'Make a GST bill', only: 'in' },
  { cat: 'travel', label: 'Make a passport or visa photo', only: 'world' },
];

export const FILE_JOBS: Record<'image' | 'pdf' | 'audio' | 'video', Job[]> = {
  image: [
    { slug: 'image-compressor', label: 'Make it smaller' },
    { slug: 'form-photo-resizer', label: 'Fit it to a form: exact pixels and KB' },
    { slug: 'jpg-to-pdf', label: 'Turn it into a PDF' },
    { slug: 'image-converter', label: 'Change it to JPG, PNG or WebP' },
    { slug: 'name-and-date-on-photo', label: 'Print a name and date on it' },
  ],
  pdf: [
    { slug: 'pdf-compressor', label: 'Make it smaller' },
    { slug: 'merge-pdf', label: 'Join it with other PDFs' },
    { slug: 'split-pdf', label: 'Take pages out of it' },
    { slug: 'pdf-to-jpg', label: 'Turn its pages into JPG' },
    { slug: 'rotate-pdf', label: 'Turn pages the right way up' },
  ],
  audio: [{ slug: 'audio-to-text', label: 'Write down what is said' }],
  video: [{ slug: 'video-to-text', label: 'Write down what is said' }],
};

// ---- Exam forms: one exam needs a photo, a signature and sometimes a thumb print ----
const PART = /^(.*) (Photo|Signature|Thumb Impression) Resizer$/;
export type ExamPart = { exam: string; part: 'Photo' | 'Signature' | 'Thumb'; t: Tool };
export function examPart(t: Tool): ExamPart | null {
  if (t.cat !== 'exam' || !t.cfg?.w || t.cfg.stamp || t.slug === 'form-photo-resizer') return null;
  const m = t.name.match(PART);
  return m && { exam: m[1], part: m[2] === 'Thumb Impression' ? 'Thumb' : (m[2] as 'Photo' | 'Signature'), t };
}
/** Every exam with its files, in the order they are listed in tools.ts. */
export const EXAMS: Map<string, ExamPart[]> = (() => {
  const m = new Map<string, ExamPart[]>();
  for (const t of TOOLS) { const p = examPart(t); if (p) m.set(p.exam, [...(m.get(p.exam) ?? []), p]); }
  return m;
})();
