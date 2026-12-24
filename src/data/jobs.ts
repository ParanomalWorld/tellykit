// What the home page offers, and how exam tools group into exams.
import { TOOLS, type Cat, type Tool } from './tools';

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

// ---- Home page: five kinds of tool with equal weight, one open at a time ----
export type Take = 'pdf' | 'image' | 'audio' | 'video' | 'link';
export type Action = {
  slug: string;
  /** Short words for the choice itself. */
  label: string;
  /** What the visitor gives it to start: a file of this kind, or a YouTube link. */
  take: Take;
  /** Takes several files at once. */
  many?: boolean;
  /** Only shown to visitors in India, or only outside it. */
  only?: 'in' | 'world';
};
export type HomeTab = {
  id: string; label: string; /** Used instead of label for visitors in India. */ labelIn?: string;
  icon: string; color: string; cat: Cat;
  actions: Action[];
};

const YOUTUBE = (slug: string, label: string): Action => ({ slug, label, take: 'link' });

export const HOME_TABS: HomeTab[] = [
  { id: 'pdf', label: 'PDF', icon: 'file', color: 'var(--red)', cat: 'pdf', actions: [
    { slug: 'pdf-compressor', label: 'Make smaller', take: 'pdf' },
    { slug: 'merge-pdf', label: 'Join PDFs', take: 'pdf', many: true },
    { slug: 'split-pdf', label: 'Take out pages', take: 'pdf' },
    { slug: 'pdf-to-jpg', label: 'PDF to JPG', take: 'pdf' },
    { slug: 'rotate-pdf', label: 'Rotate', take: 'pdf' },
  ] },
  { id: 'photo', label: 'Photo', icon: 'image', color: 'var(--violet)', cat: 'image', actions: [
    { slug: 'image-compressor', label: 'Make smaller', take: 'image' },
    { slug: 'image-resizer', label: 'Change size', take: 'image' },
    { slug: 'jpg-to-pdf', label: 'Photos to PDF', take: 'image', many: true },
    { slug: 'image-converter', label: 'Change format', take: 'image' },
  ] },
  { id: 'id', label: 'Passport', labelIn: 'Forms', icon: 'id', color: 'var(--blue)', cat: 'travel', actions: [
    ...[...EXAMS].map(([exam, parts]): Action => ({ slug: parts[0].t.slug, label: exam, take: 'image', only: 'in' })),
    { slug: 'form-photo-resizer', label: 'Another form', take: 'image', only: 'in' },
    { slug: 'us-visa-photo', label: 'US visa', take: 'image', only: 'world' },
    { slug: 'india-visa-photo', label: 'India visa', take: 'image', only: 'world' },
    { slug: 'india-passport-photo-abroad', label: 'Indian passport', take: 'image', only: 'world' },
    { slug: 'singapore-visa-passport-photo', label: 'Singapore', take: 'image', only: 'world' },
    { slug: 'new-zealand-visa-photo', label: 'New Zealand visa', take: 'image', only: 'world' },
    { slug: 'passport-size-photo', label: 'Passport size', take: 'image', only: 'in' },
    { slug: 'passport-size-photo', label: 'Any, 3.5 × 4.5 cm', take: 'image', only: 'world' },
  ] },
  { id: 'video', label: 'Video', icon: 'play', color: 'var(--rose)', cat: 'video', actions: [
    { slug: 'video-to-text', label: 'Video to text', take: 'video' },
    { slug: 'audio-to-text', label: 'Audio to text', take: 'audio' },
    YOUTUBE('youtube-transcript-generator', 'YouTube to text'),
    YOUTUBE('youtube-video-summarizer', 'YouTube summary'),
    YOUTUBE('youtube-video-to-notes', 'YouTube notes'),
  ] },
];

/** The fifth tab. These tools start from typing, not from a file. */
export const EVERYDAY: { slug: string; label: string; only?: 'in' | 'world' }[] = [
  { slug: 'qr-code-generator', label: 'Make a QR code' },
  { slug: 'gst-invoice-generator', label: 'Make a GST bill', only: 'in' },
  { slug: 'upi-qr-generator', label: 'Make a UPI QR', only: 'in' },
  { slug: 'word-counter', label: 'Count words' },
  { slug: 'age-calculator', label: 'Work out an age' },
  { slug: 'emi-calculator', label: 'Loan payments' },
  { slug: 'cgpa-to-percentage', label: 'CGPA to percent', only: 'world' },
  { slug: 'json-formatter', label: 'Format JSON', only: 'world' },
];
