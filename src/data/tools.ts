// Single source of truth. Every page, the search index, the sitemap and
// category listings are generated from this file. Add a tool = add an entry.

import { VIDEO_TOOLS } from './video';

export type Cat = 'exam' | 'travel' | 'image' | 'pdf' | 'business' | 'calc' | 'text' | 'video';

export const CATS: Record<Cat, { name: string; short: string; hi: string; icon: string; color: string; blurb: string }> = {
  exam: { name: 'Exam & Govt Form Photos', short: 'Form Photos', hi: 'सरकारी फॉर्म फोटो', icon: 'id', color: 'var(--blue)', blurb: 'Exact-size photo and signature for SSC, IBPS, UPSC, NEET, RRB, PAN and MPSC forms.' },
  travel: { name: 'Passport & Visa Photos', short: 'Passport & Visa', hi: 'पासपोर्ट और वीज़ा फोटो', icon: 'globe', color: 'var(--navy)', blurb: 'Digital photos for US, Indian, Singapore and New Zealand visa and passport applications, sized to each government\'s published rule.' },
  pdf: { name: 'PDF Tools', short: 'PDF', hi: 'PDF टूल्स', icon: 'file', color: 'var(--red)', blurb: 'Compress to a KB limit, merge, split, photos to PDF and PDF to JPG.' },
  image: { name: 'Image Tools', short: 'Images', hi: 'फोटो टूल्स', icon: 'image', color: 'var(--violet)', blurb: 'Compress to an exact KB, resize in pixels, convert JPG, PNG and WebP.' },
  video: { name: 'Video & Transcript Tools', short: 'Video to Text', hi: 'वीडियो से टेक्स्ट', icon: 'captions', color: 'var(--rose)', blurb: 'YouTube transcripts, summaries, notes, mind maps and quizzes, plus audio and video to text on your own device.' },
  business: { name: 'Business Tools', short: 'Business', hi: 'बिज़नेस', icon: 'receipt', color: 'var(--amber)', blurb: 'GST invoices and UPI payment QR codes for shops and freelancers.' },
  calc: { name: 'Calculators', short: 'Calculators', hi: 'कैलकुलेटर', icon: 'calc', color: 'var(--green)', blurb: 'Solar units and kW sizing, EMI, GST, SIP and income tax calculators.' },
  text: { name: 'Text & Developer', short: 'Text & Dev', hi: 'टेक्स्ट', icon: 'type', color: 'var(--teal)', blurb: 'Hindi/Marathi word counter, JSON formatter and QR code maker.' },
};

const KIND_ICON: Record<string, string> = {
  'pdf-merge': 'merge', 'pdf-split': 'scissors', 'pdf-compress': 'shrink', 'pdf-to-jpg': 'image', 'images-to-pdf': 'file-plus',
  'pdf-rotate': 'rotate', age: 'cake', cgpa: 'grad',
  'rejection-checker': 'shield', 'form-kit': 'file-plus', 'print-sheet': 'printer', 'sign-clean': 'pen', 'rent-receipt': 'receipt', 'income-tax': 'rupee', biodata: 'clipboard', solar: 'sun',
  'gst-invoice': 'receipt', 'upi-qr': 'qr', qr: 'qr', emi: 'calc', 'gst-calc': 'percent', sip: 'trend', 'word-count': 'type', json: 'braces',
};
const VIDEO_ICON: Record<string, string> = {
  'youtube-video-summarizer': 'list', 'youtube-video-to-notes': 'article', 'youtube-transcript-translator': 'translate', 'youtube-transcript-to-srt': 'subs',
  'youtube-video-to-mind-map': 'mindmap', 'youtube-video-to-quiz': 'question',
  'audio-to-text': 'mic', 'video-to-text': 'video', 'transcript-summarizer': 'list', 'srt-to-text': 'type',
};
export function toolIcon(t: Tool) {
  if (t.cat === 'travel') return 'id';
  if (t.kind === 'transcript') return VIDEO_ICON[t.slug] ?? 'captions';
  if (t.kind === 'image') return t.cfg?.stamp ? 'stamp' : t.cat === 'exam' ? (/signature/.test(t.slug) ? 'pen' : /thumb/.test(t.slug) ? 'thumb' : 'id') : /convert/.test(t.slug) ? 'refresh' : /resizer/.test(t.slug) ? 'resize' : 'shrink';
  return KIND_ICON[t.kind] || 'grid';
}

export type ImageCfg = {
  w?: number; h?: number;          // target pixels (both set = fixed size)
  minKB?: number; maxKB?: number;  // target file size range
  format?: 'image/jpeg' | 'image/png' | 'image/webp';
  lockDims?: boolean;              // portal requires exact pixels
  showDims?: boolean; showKB?: boolean; showFormat?: boolean;
  autoFormat?: boolean;            // converter: start with PNG for a JPG, and with JPG for everything else
  outName?: string;
  stamp?: boolean;                 // print name + date strip under the photo
  strict?: boolean;                // official photo: no white borders, and warn when the photo has to be enlarged
  head?: { min: number; max: number; cy: number }; // allowed chin-to-crown height and its centre, as % of photo height
  fit?: 'cover' | 'contain';       // starting value of the Fit menu
};

export type Tool = {
  slug: string;
  name: string;
  hi: string;
  desc: string;
  cat: Cat;
  kind:
    | 'image' | 'pdf-merge' | 'pdf-split' | 'pdf-compress' | 'pdf-to-jpg' | 'images-to-pdf'
    | 'gst-invoice' | 'upi-qr' | 'qr' | 'emi' | 'gst-calc' | 'sip' | 'word-count' | 'json' | 'pdf-rotate' | 'age' | 'cgpa'
    | 'rejection-checker' | 'form-kit' | 'print-sheet' | 'sign-clean' | 'rent-receipt' | 'income-tax' | 'biodata' | 'solar' | 'transcript';
  cfg?: any;
  kw: string[];
  popular?: boolean;
  /** Official pages the size and limits come from, and the date they were last read. */
  sources?: { label: string; url: string }[];
  checked?: string;
  note?: string; // shown above tool (e.g. "verify with latest notification")
  steps?: string[];
  faq?: [string, string][];
  /** Title shown in Google. Written the way people search. */
  title?: string;
  /** Size family, for the "other sizes" switcher. */
  group?: 'kb' | 'kb-up' | 'pdf-kb';
  kbVal?: number;
  /** 'only': the form takes the photo by camera and has no photo upload. 'also': it wants an upload and a live photo. */
  live?: 'only' | 'also';
};

/** Google title: short, starts with the words people type, ends with the brand if it fits. */
export function seoTitle(t: Tool) {
  const base = t.title ?? `${t.name} Online Free – No Upload`;
  return base.length <= 52 ? `${base} | ZutPat` : base;
}

const kbLabel = (kb: number) => (kb >= 1024 ? `${kb / 1024} MB` : `${kb} KB`);
export const kbRange = (min: number, max: number) => (max >= 1024 ? `${kbLabel(min)}–${kbLabel(max)}` : `${min}–${max} KB`);

const VERIFY = 'Sizes below match the commonly published requirements. Always cross-check with the latest official notification — every field is editable.';

// Official documents read on 25 December 2026 for the exams below. Each one was opened and
// its limits matched the values in this file. SSC, SBI and RRB are left out until their
// notices can be opened again.
const EXAM_SRC: Record<string, { label: string; url: string }[]> = {
  ibps: [{ label: 'IBPS CRP PO/MT XVI notification, Annexure III (PDF)', url: 'https://ibps.in/wp-content/uploads/Detailed-Notification_CRP-PO-XVI_Final_V1_30.06.2026.pdf' }],
  upsc: [{ label: 'UPSC photo and signature instructions (PDF)', url: 'https://upsconline.nic.in/caf/assets/PDF/instruction-photo-signature-upload-upsc.pdf' }],
  neet: [{ label: 'NEET (UG) 2026 information bulletin (PDF)', url: 'https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/02/20260208939209382.pdf' }],
  'pan-card': [{ label: 'Protean (NSDL) scanned image instructions', url: 'https://tin.tin.proteantech.in/pan/InstructionDSC.html' }],
  mpsc: [{ label: 'MPSC application form instructions (PDF)', url: 'https://mpsconline.gov.in/downloads/Instructions-for-Filling-the-Application-Form.pdf' }],
  'mht-cet': [{ label: 'CET Cell MHT-CET 2026 information brochure (PDF)', url: 'https://cetcell.mahacet.org/wp-content/uploads/2023/12/MHT-CET-2026-Information-Brochure-Updated-on-10.02.2026.pdf' }],
};
const EXAM_CHECKED = '2026-12-25';

function exam(
  slug: string, exam: string, what: 'Photo' | 'Signature' | 'Thumb Impression',
  w: number, h: number, minKB: number, maxKB: number, extraKw: string[] = [], popular = false,
  extra: Partial<Tool> = {},
): Tool {
  const kb = kbRange(minKB, maxKB);
  const src = EXAM_SRC[slug.replace(/-(photo|signature|thumb)-resizer$/, '')];
  const hiWhat = what === 'Photo' ? 'फोटो' : what === 'Signature' ? 'हस्ताक्षर' : 'अंगूठा निशान';
  return {
    slug, cat: 'exam', kind: 'image', popular,
    name: `${exam} ${what} Resizer`,
    hi: `${exam} ${hiWhat} साइज`,
    title: `${exam} ${what} Size – Resize to ${w}×${h} px, ${kb}`,
    desc: `Resize your ${what.toLowerCase()} for the ${exam} form to ${w}×${h} px and ${kb} JPG in one click. Works offline, nothing is uploaded.`,
    cfg: { w, h, minKB, maxKB, format: 'image/jpeg', lockDims: true, showDims: true, showKB: true, outName: `${slug}` } as ImageCfg,
    kw: [exam.toLowerCase(), what.toLowerCase(), `${exam} ${what} size`.toLowerCase(), 'form', 'resize', 'kb', ...extraKw],
    note: VERIFY,
    steps: [
      `Take a clear ${what === 'Photo' ? 'passport-style photo on a light background' : what === 'Signature' ? 'photo of your signature in black ink on white paper' : 'photo of your left thumb impression on white paper'}.`,
      'Drop it in the box above (or tap to choose from your phone gallery).',
      'Use Zoom and Move to frame it. The size in KB is adjusted automatically.',
      `Download the JPG — it is ${w}×${h} px and ${kb}, ready to upload.`,
    ],
    faq: [
      [`What is the ${exam} ${what.toLowerCase()} size?`, `Commonly ${w}×${h} pixels, JPG/JPEG, ${kb}. Check your exam's latest notification; you can edit every value in this tool.`],
      ['Is my photo uploaded to any server?', 'No. Everything runs inside your browser. Your photo never leaves your phone or computer.'],
      [`The portal says my file is too small. What do I do?`, `ZutPat guarantees the file is at least ${minKB} KB by adding invisible padding to the JPG — the picture is unchanged and portals accept it.`],
    ],
    ...(src ? { sources: src, checked: EXAM_CHECKED } : {}),
    ...extra,
  };
}

function kbPage(kb: number, popular = false): Tool {
  return {
    slug: `resize-image-to-${kb}kb`, cat: 'image', kind: 'image', popular, group: 'kb', kbVal: kb,
    name: `Resize Image to ${kb} KB`, hi: `फोटो का साइज ${kb} KB करें`,
    title: `Resize Image to ${kb}KB Online Free – Photo Under ${kb} KB (JPG)`,
    desc: `Reduce any photo to under ${kb} KB in one click: JPG, PNG or phone photo, best quality that fits. Free, works on mobile, nothing is uploaded.`,
    cfg: { maxKB: kb, minKB: Math.max(1, Math.round(kb * 0.6)), format: 'image/jpeg', showDims: true, showKB: true, outName: `image-${kb}kb` } as ImageCfg,
    kw: [`${kb}kb`, `${kb} kb`, `photo ${kb}kb`, `image ${kb} kb`, `jpg ${kb}kb`, 'compress', 'reduce size', 'photo', 'image'],
    steps: [
      'Choose your photo above, or tap to pick it from your phone gallery.',
      `ZutPat picks the best JPG quality that keeps the file under ${kb} KB. It shrinks the width and height only if it has to.`,
      'Change the KB limit or the pixel size if your form asks for something different.',
      `Download the JPG. It is under ${kb} KB and ready to upload.`,
    ],
    faq: [
      [`How do I reduce a photo to ${kb} KB?`, `Open this page, choose your photo and download the result. ZutPat tries every JPG quality level and keeps the best one that is under ${kb} KB. It works the same on a phone and a computer.`],
      [`How do I make a photo between ${Math.max(1, Math.round(kb * 0.6))} and ${kb} KB?`, `This page already aims for that range. If your form needs a different minimum, type it in Min KB. If the photo is too small, ZutPat adds invisible padding so it reaches the minimum.`],
      ['Will the photo look worse?', 'It keeps the highest quality that fits. For very big phone photos, a smaller pixel size often looks sharper than heavy compression, so ZutPat lowers the pixels first when needed.'],
      ['Is my photo uploaded anywhere?', 'No. It is processed inside your browser and never leaves your device.'],
    ],
  };
}

function upPage(kb: number): Tool {
  return {
    slug: `increase-image-size-to-${kb}kb`, cat: 'image', kind: 'image', group: 'kb-up', kbVal: kb,
    name: `Increase Image Size to ${kb} KB`, hi: `फोटो का साइज ${kb} KB तक बढ़ाएं`,
    title: `Increase Image Size to ${kb}KB Online – Make Photo ${kb} KB`,
    desc: `Portal says "file too small"? Make any photo at least ${kb} KB without changing how it looks. JPG, free, nothing is uploaded.`,
    cfg: { minKB: kb, maxKB: Math.round(kb * 1.2), format: 'image/jpeg', showDims: true, showKB: true, outName: `image-${kb}kb` } as ImageCfg,
    kw: [`increase ${kb}kb`, `increase image size to ${kb}kb`, `jpg size increase ${kb}kb`, `photo ${kb} kb`, 'increase size', 'too small', 'minimum kb'],
    steps: [
      'Choose the photo the portal rejected as too small.',
      `ZutPat saves it at the best quality and, if it is still under ${kb} KB, adds invisible padding inside the JPG file.`,
      'Set a different minimum or maximum KB if your form asks for it.',
      `Download the JPG. It is at least ${kb} KB and looks exactly the same.`,
    ],
    faq: [
      [`How do I increase a photo's size to ${kb} KB?`, `Choose the photo above. ZutPat first saves it at the highest quality. If the file is still smaller than ${kb} KB, it adds blank data inside the JPG so the file reaches ${kb} KB. The picture does not change.`],
      ['Will the portal accept a padded file?', 'Yes. It is a normal JPG that opens everywhere. Portals check the file size and pixel size, and both will match.'],
      ['Can I also change the pixel size?', 'Yes. Type the width and height your form asks for. The KB range is kept after resizing.'],
      ['Is my photo uploaded anywhere?', 'No. It is processed inside your browser and never leaves your device.'],
    ],
  };
}

function pdfKb(label: string, kb: number, popular = false): Tool {
  const nice = kbLabel(kb);
  return {
    slug: `compress-pdf-to-${label.toLowerCase()}`, cat: 'pdf', kind: 'pdf-compress', popular, group: 'pdf-kb', kbVal: kb,
    name: `Compress PDF to ${nice}`, hi: `PDF का साइज ${nice} करें`,
    title: `Compress PDF to ${label} Online Free – Under ${nice}, No Upload`,
    desc: `Reduce a scanned PDF, marksheet or certificate to under ${nice} for government portals and email. Free, runs in your browser, nothing is uploaded.`,
    cfg: { targetKB: kb },
    kw: [label.toLowerCase(), `pdf ${label.toLowerCase()}`, `pdf under ${label.toLowerCase()}`, 'compress pdf', 'reduce pdf size', 'pdf kb'],
    faq: [
      [`How do I compress a PDF to ${nice}?`, `Choose your PDF above. ZutPat lowers the image quality inside the PDF step by step until it is under ${nice}, and shows you the result before you download.`],
      ['Will the text stay readable?', 'For scanned pages, yes in most cases. If a page looks blurry, try a slightly bigger limit or split the PDF and compress the parts.'],
      ['Is my PDF uploaded anywhere?', 'No. It is processed inside your browser and never leaves your device.'],
    ],
  };
}

type TravelSpec = {
  slug: string; doc: string; hi: string; w: number; h: number; minKB: number; maxKB: number;
  /** The published rule in words. The preset above sits inside it. */
  rule: string;
  head?: ImageCfg['head']; headText: string;
  background: string; extra: string;
  sources: { label: string; url: string }[]; checked: string; kw: string[]; popular?: boolean;
};

/** Passport or visa photo for an online application. Take every number from the government's own page. */
function travel(s: TravelSpec): Tool {
  return {
    slug: s.slug, cat: 'travel', kind: 'image', popular: s.popular,
    name: `${s.doc} Photo`, hi: s.hi,
    title: `${s.doc} Photo Size – ${s.w}×${s.h} px Digital Photo`,
    desc: `Crop your photo for the ${s.doc} online application: ${s.w}×${s.h} px JPG, inside the official file size limit. Free, nothing is uploaded.`,
    cfg: { w: s.w, h: s.h, minKB: s.minKB, maxKB: s.maxKB, format: 'image/jpeg', showDims: true, showKB: true, strict: true, head: s.head, outName: s.slug } as ImageCfg,
    kw: [s.doc.toLowerCase(), 'passport photo', 'visa photo', 'photo size', `${s.w}x${s.h}`, ...s.kw],
    note: `Official rule: ${s.rule} This tool sets the size and file limit. The pose, background and lighting are up to you, and the office makes the final decision.`,
    sources: s.sources, checked: s.checked,
    steps: [
      `Ask someone to take a sharp, recent photo from about 1.5 m away, with your shoulders in the picture. Background: ${s.background}.`,
      'Choose the original photo above, not a copy from a chat app.',
      s.head ? 'Use Zoom and Move until your head, from chin to the top of your head, fits between the two dashed ovals.' : 'Use Zoom and Move to centre your face, with a clear gap around the top and sides of your head.',
      `Download the JPG. It is ${s.w}×${s.h} px and ready for the online form.`,
    ],
    faq: [
      [`What is the ${s.doc} photo size?`, `${s.rule} This page makes a ${s.w}×${s.h} px JPG, which is inside that rule.`],
      ['How big should my head be?', s.headText],
      ['Can I edit or retouch the photo?', s.extra],
      ['Is my photo uploaded to any server?', 'No. Everything runs inside your browser. Your photo never leaves your phone or computer.'],
    ],
  };
}

export const TOOLS: Tool[] = [
  // ---------- Exam / Government form photos ----------
  // Sizes checked on 24 December 2026. The comment above each exam names the official document.
  // Where that document gives cm and not pixels, the pixels here are the cm size at 200 DPI.

  // SSC: CGL 2026 notice, paras 9.4 to 9.6. ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_cgl_2026.pdf
  exam('ssc-photo-resizer', 'SSC', 'Photo', 276, 354, 20, 50, ['cgl', 'chsl', 'mts', 'gd'], true, {
    live: 'only',
    title: 'SSC Photo Size 2026 – Live Photo Rule & Photo Resizer',
    desc: 'SSC CGL 2026 takes your photo live with the camera, so there is no photo file to upload. Read the rule, or make a 276×354 px, 20–50 KB JPG if another form asks for one.',
    note: 'The SSC CGL 2026 notice says you do not need a ready photo. The form takes it live with your camera, and you must not photograph an old photo. You still upload a signature. Use this tool only if your notice asks for a photo file.',
    steps: [
      'For SSC CGL 2026, do not make a photo file. Sit in good light with a plain background and keep the camera at eye level.',
      'Look straight ahead with your whole face inside the area shown. Do not wear a cap, mask or glasses.',
      'Make your signature file with the SSC Signature Resizer.',
      'If a different notice does ask for a photo file, choose your photo above and download the JPG.',
    ],
    faq: [
      ['What is the SSC photo size?', 'The SSC CGL 2026 form has no photo upload. It takes a live photo with your camera. The 276×354 px, 20–50 KB setting here is an older common size, for notices that still ask for a file.'],
      ['Can I take a live photo of my printed photo?', 'No. The SSC CGL 2026 notice says you must not capture a photo of an existing photograph.'],
      ['Is my photo uploaded to any server?', 'No. Everything runs inside your browser. Your photo never leaves your phone or computer.'],
    ],
  }),
  exam('ssc-signature-resizer', 'SSC', 'Signature', 472, 157, 10, 20, ['cgl', 'chsl', 'mts', 'gd'], true, {
    note: 'The SSC CGL 2026 notice asks for a JPG of 10–20 KB, about 6.0 cm wide and 2.0 cm high (472×157 px at 200 DPI). Blurred or very small signatures are rejected. Check the notice for your own exam.',
  }),

  // IBPS: CRP PO/MT XVI notification, Annexure III. ibps.in/wp-content/uploads/Detailed-Notification_CRP-PO-XVI_Final_V1_30.06.2026.pdf
  exam('ibps-photo-resizer', 'IBPS', 'Photo', 200, 230, 20, 50, ['po', 'clerk', 'rrb', 'bank'], true, {
    live: 'also', note: 'These match the IBPS PO/MT 2026 notice. The form also takes a live photo with your webcam or phone, besides this file. Check the notice for your own exam.',
  }),
  exam('ibps-signature-resizer', 'IBPS', 'Signature', 140, 60, 10, 20, ['po', 'clerk', 'bank']),
  exam('ibps-thumb-resizer', 'IBPS', 'Thumb Impression', 240, 240, 20, 50, ['left thumb', 'bank']),

  // SBI: Junior Associates 2026 advertisement CRPD/CR/2026-27/17. sbi.bank.in/webfiles/uploads/files_2627/08/JA_2026_Detailed_Advt_Eng.pdf
  exam('sbi-photo-resizer', 'SBI', 'Photo', 200, 230, 20, 50, ['po', 'clerk', 'bank'], false, {
    live: 'also', note: 'These match the SBI Junior Associate 2026 advertisement. The form also takes a live photo with your webcam or phone, besides this file. Check the notice for your own exam.',
  }),
  exam('sbi-signature-resizer', 'SBI', 'Signature', 140, 60, 10, 20, ['po', 'clerk', 'bank']),

  // UPSC: photo and signature instructions. upsconline.nic.in/caf/assets/PDF/instruction-photo-signature-upload-upsc.pdf
  exam('upsc-photo-resizer', 'UPSC', 'Photo', 500, 500, 20, 200, ['ias', 'cse', 'nda', 'cds'], false, {
    live: 'also', note: 'UPSC asks for a JPG of 20–200 KB with a plain white background and your face filling at least 75% of it. It gives no pixel size for the photo; 500×500 is our choice. The form also takes a live photo, which must match this one.',
  }),
  exam('upsc-signature-resizer', 'UPSC', 'Signature', 500, 500, 20, 100, ['ias', 'cse', 'nda', 'cds', 'triple signature', 'three signatures'], false, {
    cfg: { w: 500, h: 500, minKB: 20, maxKB: 100, format: 'image/jpeg', lockDims: true, showDims: true, showKB: true, fit: 'contain', outName: 'upsc-signature-resizer' } as ImageCfg,
    note: 'UPSC wants three signatures in one image: sign three times, one below the other, in black ink on plain white paper. The file must be a JPG of 20–100 KB and 350–500 pixels.',
    steps: [
      'On plain white paper, sign three times in black ink, one below the other, with a clear gap between them.',
      'Take one photo of all three signatures from straight above, in good light, and choose it here.',
      'Check that all three signatures are fully visible in the preview.',
      'Download the JPG. It is 500×500 px and 20–100 KB, ready to upload.',
    ],
    faq: [
      ['What is the UPSC signature size?', 'JPG, 20 KB to 100 KB, 350 to 500 pixels, with three signatures one below the other in a single image. This tool makes 500×500 px.'],
      ['Can I upload just one signature?', 'No. UPSC asks for exactly three signatures in the same image, and rejects files that do not follow its instructions.'],
      ['Is my signature uploaded to any server?', 'No. Everything runs inside your browser. Your file never leaves your phone or computer.'],
    ],
  }),

  // NEET: NEET (UG) 2026 bulletin, page 16. cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/02/20260208939209382.pdf
  // JEE Main 2027 has the same limits. CUET (UG) 2026 allows a signature of 10–50 KB.
  exam('neet-photo-resizer', 'NEET', 'Photo', 350, 450, 10, 200, ['nta', 'medical', 'jee', 'cuet'], true, {
    live: 'also', note: 'NTA asks for a JPG of 10–200 KB with your face filling 80% of it. It gives no pixel size; 350×450 is our choice. The form also takes a live photo with your camera. Check the bulletin for your own exam.',
  }),
  exam('neet-signature-resizer', 'NEET', 'Signature', 350, 150, 10, 100, ['nta', 'jee', 'cuet'], false, {
    note: 'The NEET 2026 and JEE Main 2027 bulletins ask for a JPG of 10–100 KB. For CUET (UG) 2026 the limit is 10–50 KB, so set Max KB to 50. NTA gives no pixel size; 350×150 is our choice.',
  }),

  // RRB: CEN 06/2026 (NTPC) paras 14.4 and 14.5.1, CEN 08/2026 (Station Master) paras 16.5 and 16.6. Published on rrb.indianrailways.gov.in
  exam('rrb-photo-resizer', 'Railway RRB', 'Photo', 240, 320, 30, 70, ['ntpc', 'group d', 'alp', 'railway'], false, {
    live: 'only',
    title: 'RRB Photo Size 2026 – Live Photo Rule & Photo Resizer',
    desc: 'RRB 2026 forms take your photo live with the camera, so there is no photo file to upload. Read the rule, or make a 240×320 px, 30–70 KB JPG if another form asks for one.',
    note: 'The RRB NTPC (CEN 06/2026) and Station Master (CEN 08/2026) notices take your photo live with a webcam or phone camera. You still upload a signature. Use this tool only if your notice asks for a photo file.',
    steps: [
      'For these RRB forms, do not make a photo file. Stand against a pure plain white background in good light.',
      'Face the camera with your eyes fully open. Do not wear a cap, mask or glasses.',
      'Make your signature file with the Railway RRB Signature Resizer.',
      'If a different notice does ask for a photo file, choose your photo above and download the JPG.',
    ],
    faq: [
      ['What is the RRB photo size?', 'The 2026 RRB NTPC and Station Master forms have no photo upload. They take a live photo with your camera. The 240×320 px, 30–70 KB setting here is an older common size, for notices that still ask for a file.'],
      ['Is my photo uploaded to any server?', 'No. Everything runs inside your browser. Your photo never leaves your phone or computer.'],
    ],
  }),
  exam('rrb-signature-resizer', 'Railway RRB', 'Signature', 140, 60, 30, 49, ['ntpc', 'group d', 'railway'], false, {
    note: 'The 2026 RRB notices ask for a JPG of 30–49 KB, at least 140×60 px, in black ink on white paper. Sign in running handwriting, not capital or separate letters.',
  }),

  // PAN: Protean (formerly NSDL) scanned image table. tin.tin.proteantech.in/pan/InstructionDSC.html
  // Another Protean page says up to 50 KB for both. The smaller limits pass either rule. UTIITSL limits were not found.
  exam('pan-card-photo-resizer', 'PAN Card', 'Photo', 197, 276, 5, 20, ['nsdl', 'utiitsl', '3.5x2.5', '200 dpi'], true, {
    note: 'Protean (NSDL) lists a colour JPG of 3.5×2.5 cm at 200 DPI, up to 20 KB. Another Protean page allows 50 KB, so we keep to the smaller limit. We could not confirm the UTIITSL limits, so check its form if you apply there.',
  }),
  exam('pan-card-signature-resizer', 'PAN Card', 'Signature', 354, 157, 5, 10, ['nsdl', 'utiitsl', '200 dpi'], false, {
    note: 'Protean (NSDL) lists a colour JPG of 2×4.5 cm at 200 DPI, up to 10 KB. Another Protean page allows 50 KB, so we keep to the smaller limit. We could not confirm the UTIITSL limits, so check its form if you apply there.',
  }),

  // MPSC: application instructions. mpsconline.gov.in/downloads/Instructions-for-Filling-the-Application-Form.pdf
  exam('mpsc-photo-resizer', 'MPSC', 'Photo', 276, 354, 5, 50, ['maharashtra', 'police bharti', 'talathi']),
  exam('mpsc-signature-resizer', 'MPSC', 'Signature', 276, 118, 5, 50, ['maharashtra', 'police bharti', 'talathi'], false, {
    note: 'MPSC asks for a JPG up to 50 KB, 3.5 cm wide and 1.5 cm high (276×118 px at 200 DPI). Police Bharti and Talathi forms can differ, so check that notice.',
  }),

  // MHT-CET: 2026 brochure (updated 10 Feb 2026), page 8. cetcell.mahacet.org/wp-content/uploads/2023/12/MHT-CET-2026-Information-Brochure-Updated-on-10.02.2026.pdf
  // The brochure has no signature rule, so the signature values are not confirmed.
  exam('mht-cet-photo-resizer', 'MHT-CET', 'Photo', 600, 600, 100, 5120, ['mht cet', 'cet', 'mhcet', 'maharashtra', 'pcm', 'pcb'], true, {
    note: 'The MHT-CET 2026 brochure asks for a 2×2 inch colour photo (600×600 px at 300 DPI) of 100 KB to 5 MB, on a plain light background. Check the 2027 brochure when the CET Cell releases it.',
  }),
  exam('mht-cet-signature-resizer', 'MHT-CET', 'Signature', 280, 120, 5, 20, ['mht cet', 'cet', 'mhcet', 'maharashtra', 'pcm', 'pcb'], false, {
    note: 'The MHT-CET 2026 brochure gives no signature size. These values come from other published guides and are not confirmed, so follow the limits shown on the form. Every field is editable.',
  }),
  {
    slug: 'photo-rejection-checker', cat: 'exam', kind: 'rejection-checker', popular: true,
    name: 'Photo Rejection Checker', hi: 'फोटो रिजेक्ट क्यों हो रही है',
    title: 'Photo Rejected by Form? Check KB, Pixels & Fix Free',
    desc: 'Find out if your exam form will reject your photo or signature. Checks format, KB and pixel size against the form, then fixes the file in one click.',
    kw: ['photo rejected', 'check photo size', 'photo not uploading', 'invalid photo', 'signature rejected', 'upload error'],
    steps: ['Choose your exam and whether it is the photo or the signature.', 'Choose the file you were going to upload.', 'See what passes and what fails: format, KB, pixels.', 'Press "Fix it for me", look at the preview and download.'],
  },
  {
    slug: 'exam-form-kit', cat: 'exam', kind: 'form-kit', popular: true,
    name: 'Exam Form Kit', hi: 'फोटो + साइन एक साथ',
    title: 'Exam Photo + Signature Resize Together – Free ZIP',
    desc: 'Resize your photo, signature and thumb impression for SSC, IBPS, NEET, MHT-CET and other forms in one go, and download them together as a ZIP.',
    kw: ['photo and signature', 'form kit', 'all in one', 'zip', 'cyber cafe', 'thumb'],
    steps: ['Choose your exam.', 'Add your photo, signature and, if asked, thumb impression.', 'Press "Make my form kit" and look at each preview.', 'Download the ZIP. Every file is already named.'],
  },
  {
    slug: 'passport-photo-print', cat: 'exam', kind: 'print-sheet', popular: true,
    name: 'Passport Photo Print Sheet', hi: 'पासपोर्ट फोटो प्रिंट शीट',
    title: 'Passport Photo Print Sheet – 8 Photos on 4x6 or A4',
    desc: 'Put 8 passport photos on a 4×6 inch print or fill an A4 sheet, with cut lines at the correct 3.5 × 4.5 cm size. PDF or JPG, free, nothing is uploaded.',
    kw: ['passport photo print', '8 photos on 4x6', 'photo sheet', 'a4 photo sheet', 'print passport photo', 'stamp size'],
    steps: ['Choose your photo.', 'Pick the paper and the photo size.', 'Use Zoom and Move so the face is centred.', 'Download the PDF and print it at "Actual size" (100%).'],
  },
  {
    slug: 'signature-background-remover', cat: 'exam', kind: 'sign-clean',
    name: 'Signature Background Remover', hi: 'साइन का बैकग्राउंड हटाएं',
    title: 'Signature Background Remover Online – White or PNG',
    desc: 'Take a phone photo of your signature and get clean ink on a white or transparent background, cropped and ready for a form. Free, nothing is uploaded.',
    kw: ['signature background remove', 'signature cleaner', 'signature white background', 'transparent signature', 'signature png'],
    steps: ['Sign on plain white paper and take a photo in good light.', 'Choose the photo here.', 'Move the slider until only the ink is left.', 'Download it, or continue to set the KB size.'],
  },
  {
    slug: 'name-and-date-on-photo', cat: 'exam', kind: 'image', popular: true,
    name: 'Name & Date on Photo', hi: 'फोटो पर नाम और तारीख',
    desc: 'Add your name and the date the photo was taken below your passport photo, if your form asks for it, then fit it to the KB limit.',
    cfg: { w: 350, h: 450, minKB: 20, maxKB: 200, format: 'image/jpeg', showDims: true, showKB: true, stamp: true, outName: 'photo-name-date' },
    kw: ['name and date on photo', 'date on photo', 'name below photo', 'photo with name'],
    note: 'Check your notification for whether it wants the name and date on the photo, and which size. Every value can be edited.',
    steps: ['Choose a recent photo with a plain light background.', 'Type your name exactly as in the form and the date the photo was taken.', 'Adjust Zoom and Move so your face is centred above the strip.', 'Download the JPG and upload it.'],
  },
  {
    slug: 'form-photo-resizer', cat: 'exam', kind: 'image', popular: true,
    name: 'Any Form Photo Resizer (Custom)', hi: 'कोई भी फॉर्म फोटो',
    desc: 'Enter the pixel size and KB range your form asks for — get an exact JPG in seconds. For any exam, job or scholarship portal.',
    cfg: { w: 300, h: 400, minKB: 20, maxKB: 50, format: 'image/jpeg', showDims: true, showKB: true, outName: 'form-photo' },
    kw: ['custom', 'any form', 'scholarship', 'job', 'pixel', 'kb', 'passport size'],
  },
  {
    slug: 'passport-size-photo', cat: 'exam', kind: 'image', popular: true,
    name: 'Passport Size Photo (3.5 × 4.5 cm)', hi: 'पासपोर्ट साइज फोटो',
    title: 'Passport Size Photo Online – 3.5×4.5 cm (413×531 px), Free',
    desc: 'Make a 3.5 × 4.5 cm passport size photo (413 × 531 px at 300 DPI) from any phone photo, as JPG for online forms. Free, nothing is uploaded.',
    cfg: { w: 413, h: 531, minKB: 20, maxKB: 100, format: 'image/jpeg', showDims: true, showKB: true, outName: 'passport-size-photo' } as ImageCfg,
    kw: ['passport size photo', 'passport photo', '3.5x4.5', '35x45 mm', '3.5 x 4.5 cm', 'photo in cm', '413x531'],
    note: 'Many forms use 3.5 × 4.5 cm. Some ask for other sizes or KB limits — check your notification and change the values.',
    steps: ['Take a photo facing the camera, on a plain light wall, in good light.', 'Choose it above and use Zoom and Move so your face fills about three-quarters of the box.', 'Change the KB limit if your form asks for one.', 'Download the JPG and upload it, or print it at 3.5 × 4.5 cm.'],
    faq: [
      ['What is passport size photo in pixels?', '3.5 × 4.5 cm at 300 DPI is 413 × 531 pixels. At 200 DPI it is 276 × 354 pixels, which many exam forms use.'],
      ['What is passport size in inches?', 'About 1.38 × 1.77 inches (35 × 45 mm).'],
      ['Can I print it?', 'Yes. Print the JPG at 3.5 × 4.5 cm, or put several on one A4 page with the JPG to PDF tool.'],
    ],
  },
  {
    slug: 'signature-resizer', cat: 'exam', kind: 'image', popular: true,
    name: 'Signature Resizer (10–20 KB)', hi: 'सिग्नेचर 10-20 KB',
    title: 'Signature Resize 10–20 KB Online – JPG for Any Form',
    desc: 'Resize a photo of your signature to 10–20 KB JPG for any online form. Set the pixel size your form asks for. Free, nothing is uploaded.',
    cfg: { w: 300, h: 120, minKB: 10, maxKB: 20, format: 'image/jpeg', showDims: true, showKB: true, outName: 'signature' } as ImageCfg,
    kw: ['signature resize', 'signature 10 kb', 'signature 20kb', 'signature size', 'sign resize', 'signature jpg'],
    steps: ['Sign in black or blue ink on plain white paper.', 'Take a photo from straight above in good light, and choose it here.', 'Zoom and move so the signature fills the box. Change pixels or KB if your form asks.', 'Download the JPG and upload it.'],
  },

  // ---------- Passport and visa photos, by country ----------
  // KB here means 1024 bytes, so maximums sit a little under the published limit in case a portal counts 1000.
  travel({
    slug: 'us-visa-photo', doc: 'US Visa', hi: 'अमेरिका वीज़ा फोटो', popular: true,
    // The 20:1 compression limit makes 54,000 bytes the smallest valid 600×600 file.
    w: 600, h: 600, minKB: 54, maxKB: 230,
    rule: 'square JPEG in colour (sRGB), 600×600 to 1200×1200 px, 240 kB or less, compressed no more than 20:1.',
    head: { min: 50, max: 69, cy: 42 },
    headText: 'From the bottom of the chin to the top of the head must be 50% to 69% of the photo height. The dashed ovals in the preview show the smallest and largest size allowed.',
    background: 'plain white or off-white',
    extra: 'Cropping is fine. You may not digitally enhance the photo or change your appearance, and that includes removing red-eye. Glasses are not allowed, except in rare cases.',
    sources: [
      { label: 'US Department of State: Digital Image Requirements', url: 'https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos/digital-image-requirements.html' },
      { label: 'US Department of State: Photo Requirements', url: 'https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos.html' },
    ],
    checked: '2026-12-24', kw: ['usa', 'america', 'ds-160', 'ds160', '2x2', 'b1 b2', 'f1', 'h1b'],
  }),
  travel({
    slug: 'india-visa-photo', doc: 'India Visa', hi: 'भारत वीज़ा फोटो',
    w: 600, h: 600, minKB: 10, maxKB: 290,
    rule: 'square JPEG, at least 10 KB. The regular visa form allows up to 300 KB and 350×350 to 1000×1000 px; the e-Visa form allows up to 1 MB.',
    head: { min: 50, max: 69, cy: 42 },
    headText: 'The regular visa instructions ask for a head of 25 to 35 mm (1 to 1⅜ inch). On a 2×2 inch photo that is about 50% to 69% of the height, which is what the dashed ovals show.',
    background: 'plain white or light, with no shadows',
    extra: 'Cropping to a square is part of the official instructions. Do not add a border, and take the photo with eyes open and without spectacles.',
    sources: [
      { label: 'Government of India: e-Visa', url: 'https://indianvisaonline.gov.in/evisa/' },
      { label: 'Government of India: regular visa instructions', url: 'https://indianvisaonline.gov.in/visa/instruction.html' },
      { label: 'Government of India: photo upload guide (PDF)', url: 'https://indianvisaonline.gov.in/visa/VSS_IMAGE.pdf' },
    ],
    checked: '2026-12-24', kw: ['e-visa', 'evisa', 'indian visa', 'tourist visa', '2x2'],
  }),
  travel({
    slug: 'india-passport-photo-abroad', doc: 'Indian Passport (Abroad)', hi: 'भारतीय पासपोर्ट फोटो (विदेश से)',
    w: 630, h: 810, minKB: 20, maxKB: 240,
    rule: 'colour photo of 630×810 px, no more than 250 KB, as published by Indian missions abroad.',
    head: { min: 80, max: 85, cy: 49 },
    headText: 'The face should take up 80% to 85% of the photo, with the full head from the top of the hair to the chin and the top of the shoulders in view.',
    background: 'white',
    extra: 'No. The guidelines say the photo should be unaltered by computer software. Use this page only to set the crop and the size, and do not use filters or retouching.',
    sources: [
      { label: 'Embassy of India, Lima: ICAO photo guidelines (PDF)', url: 'https://eoilima.gov.in/docs/Guidelines%20for%20ICAO%20Compliant%20Photographs%20for%20Passport%20Applications..pdf' },
      { label: 'High Commission of India, Ottawa: ICAO photo guidelines (PDF)', url: 'https://hciottawa.gov.in/pdf/Guidelines_for_ICAO_Compliant_Photographs_for_Passport%20_Application.pdf' },
    ],
    checked: '2026-12-24', kw: ['nri', 'passport seva', 'icao', 'embassy', 'consulate', 'indian passport renewal'],
  }),
  travel({
    slug: 'singapore-visa-passport-photo', doc: 'Singapore Visa & Passport', hi: 'सिंगापुर वीज़ा और पासपोर्ट फोटो',
    // 146 KB also fits the 150 KB limit on ICA's older passport page.
    w: 400, h: 514, minKB: 10, maxKB: 146,
    rule: 'exactly 400×514 px for ICA e-Services, up to 8 MB. An older ICA passport page says 150 KB, so this page stays under that too.',
    head: { min: 56, max: 77, cy: 46 },
    headText: 'ICA asks for 25 to 35 mm from chin to crown on a 35×45 mm photo. That is about 56% to 77% of the height, which is what the dashed ovals show.',
    background: 'white (light grey if your hair or head covering is white)',
    extra: 'No. ICA does not accept photos that have been altered or enhanced, including removing moles or birthmarks. Resizing to 400×514 px is required.',
    sources: [
      { label: 'ICA Singapore: Photo Guidelines', url: 'https://www.ica.gov.sg/photo-guidelines' },
      { label: 'ICA Singapore: passport photo image page', url: 'https://apples.ica.gov.sg/apples/xhtml/info/photo_image.xhtml' },
    ],
    checked: '2026-12-24', kw: ['ica', 'singapore visa', 'singapore passport', 'long-term visit pass'],
  }),
  travel({
    slug: 'new-zealand-visa-photo', doc: 'New Zealand Visa', hi: 'न्यूज़ीलैंड वीज़ा फोटो',
    w: 1200, h: 1600, minKB: 510, maxKB: 2900,
    rule: 'upright JPG, 900×1200 to 2250×3000 px, between 500 KB and 3 MB.',
    head: { min: 70, max: 80, cy: 48 },
    headText: 'Your face should take up 70% to 80% of the frame, with a clear gap around the head. The dashed ovals show both sizes.',
    background: 'plain and light-coloured',
    extra: 'Keep it to cropping and resizing. Do not use filters, beauty effects or retouching.',
    sources: [
      { label: 'Immigration New Zealand: photo upload error messages', url: 'https://www.immigration.govt.nz/new-zealand-visas/apply-for-a-visa/tools-and-information/acceptable-photos/uploading-visa-photo-error-messages' },
      { label: 'Immigration New Zealand: Taking acceptable visa photos (PDF)', url: 'https://www.immigration.govt.nz/assets/inz/documents/apply-for-a-visa/Taking-acceptable-visa-photos.pdf' },
    ],
    checked: '2026-12-24', kw: ['nz visa', 'nzeta', 'inz'],
  }),
  travel({
    slug: 'new-zealand-passport-photo', doc: 'New Zealand Passport', hi: 'न्यूज़ीलैंड पासपोर्ट फोटो',
    w: 1200, h: 1600, minKB: 260, maxKB: 4800,
    rule: 'colour JPG in a 3:4 portrait shape, 900 to 4500 px wide and 1200 to 6000 px high, between 250 KB and 5 MB.',
    headText: 'The passport office does not publish a number. It asks for a clear gap around the top and sides of your head.',
    background: 'plain and light-coloured, with strong contrast to your face',
    extra: 'You can crop the photo to the correct head size. Do not use filters, beauty effects, AI or other digital tools. Selfies are rejected.',
    sources: [{ label: 'New Zealand Passports: Passport photos', url: 'https://www.passports.govt.nz/passport-photos' }],
    checked: '2026-12-24', kw: ['nz passport', 'kiwi passport', '3:4'],
  }),

  // ---------- Image ----------
  {
    slug: 'image-compressor', cat: 'image', kind: 'image', popular: true,
    name: 'Image Compressor (to exact KB)', hi: 'फोटो कंप्रेस',
    title: 'Compress Image to Any Size in KB – Free, No Upload',
    desc: 'Set a maximum size in KB and get the best-quality JPG or WebP that fits. Free, no sign-up, and your photo is not uploaded.',
    cfg: { maxKB: 100, format: 'image/jpeg', showDims: true, showKB: true, showFormat: true, outName: 'compressed' },
    kw: ['compress', 'reduce', 'kb', 'optimize', 'jpg', 'png'],
    steps: ['Choose your photo.', 'Type the most KB it may have. It starts at 100.', 'Compare the result with the original.', 'Download it.'],
    faq: [
      ['Which format should I use?', 'JPG works in almost every form. WebP is lighter, but some websites do not accept it.'],
      ['Does it work with iPhone photos?', 'Yes. It opens HEIC photos and saves them as JPG, PNG or WebP.'],
    ],
  },
  kbPage(10), kbPage(20, true), kbPage(30), kbPage(40), kbPage(50, true), kbPage(100), kbPage(150), kbPage(200), kbPage(300), kbPage(500),
  upPage(20), upPage(50), upPage(100), upPage(200),
  {
    slug: 'image-resizer', cat: 'image', kind: 'image',
    name: 'Image Resizer (pixels)', hi: 'फोटो रिसाइज़',
    title: 'Resize Image in Pixels Online Free – No Upload',
    desc: 'Change width and height in pixels, crop to fit or pad with white. JPG, PNG or WebP output.',
    cfg: { w: 1080, h: 1080, format: 'image/jpeg', showDims: true, showFormat: true, outName: 'resized' },
    kw: ['resize', 'pixels', 'width', 'height', 'crop', 'instagram'],
    steps: ['Choose your photo.', 'Type the width and height in pixels.', 'Choose whether to crop it or show the whole photo with a white border.', 'Download it.'],
    faq: [
      ['How do I keep the same shape?', 'Type only the width and clear the height, or the other way round. ZutPat works out the other number.'],
      ['Can I make a photo bigger?', 'Yes, but enlarging a small photo makes it look softer.'],
    ],
  },
  {
    slug: 'image-converter', cat: 'image', kind: 'image',
    name: 'Image Converter (JPG / PNG / WebP)', hi: 'फोटो फॉर्मेट बदलें',
    title: 'Convert HEIC, PNG or WebP to JPG Online Free',
    desc: 'Convert iPhone HEIC to JPG, PNG to JPG, JPG to PNG, WebP to JPG and more. Transparent areas become white for JPG.',
    cfg: { format: 'image/jpeg', showFormat: true, autoFormat: true, outName: 'converted' },
    kw: ['convert', 'png to jpg', 'jpg to png', 'webp to jpg', 'heic to jpg', 'iphone photo', 'format'],
    steps: ['Choose your photo.', 'It becomes a JPG, or a PNG if it was a JPG already. Change this under Format.', 'Download it.'],
    faq: [
      ['How do I turn a HEIC photo into JPG?', 'Choose the HEIC photo and download it. ZutPat makes it a JPG for you.'],
      ['What happens to a transparent background?', 'PNG and WebP keep it. JPG has no transparency, so the background becomes white.'],
    ],
  },

  // ---------- PDF ----------
  {
    slug: 'pdf-compressor', cat: 'pdf', kind: 'pdf-compress', popular: true,
    name: 'PDF Compressor (to KB)', hi: 'PDF कंप्रेस',
    title: 'Compress PDF Online Free – Choose the Size in KB',
    desc: 'Shrink scanned PDFs to a target size in KB — for forms, applications and email. Free, and your file is not uploaded.',
    cfg: { targetKB: 500 }, kw: ['compress pdf', 'reduce pdf', 'pdf size', 'kb', 'mb'],
    steps: ['Choose your PDF.', 'Type the largest size allowed, in KB. 1 MB is 1024 KB.', 'Press Compress and look at the result.', 'Download it.'],
    faq: [
      ['Can I still select the text afterwards?', 'No. Pages are saved as images to make them lighter, so keep the original PDF too.'],
      ['Which documents does it suit best?', 'Scans, certificates and photos saved as PDF. A PDF with only text is usually small already.'],
    ],
  },
  pdfKb('50KB', 50), pdfKb('100KB', 100, true), pdfKb('200KB', 200), pdfKb('300KB', 300), pdfKb('500KB', 500), pdfKb('1MB', 1024),
  {
    slug: 'merge-pdf', cat: 'pdf', kind: 'pdf-merge', popular: true,
    name: 'Merge PDF', hi: 'PDF जोड़ें',
    title: 'Merge PDF Online Free – Join PDFs Into One',
    desc: 'Combine multiple PDFs into one, in the order you choose. Files never leave your device.',
    kw: ['merge', 'combine', 'join pdf', 'add pdf'],
    steps: ['Choose two or more PDFs.', 'Use the arrows to put them in order.', 'Press Merge PDFs. The file downloads by itself.'],
    faq: [
      ['Does the quality change?', 'No. The pages are copied as they are.'],
      ['Can I merge a PDF that has a password?', 'Not directly. Save a copy without the password first.'],
    ],
  },
  {
    slug: 'split-pdf', cat: 'pdf', kind: 'pdf-split',
    name: 'Split PDF / Extract Pages', hi: 'PDF पेज अलग करें',
    title: 'Split PDF Online Free – Extract Pages From a PDF',
    desc: 'Pick pages like 1-3, 5 and save them as a new PDF, or split every page into a separate file.',
    kw: ['split', 'extract pages', 'remove pages', 'separate'],
    steps: ['Choose your PDF.', 'Type the pages you want to keep, such as 1-3, 5.', 'Press Extract to one PDF, or Split every page to download a ZIP.'],
    faq: [
      ['How do I remove one page?', 'Type all the others. To remove page 3 from a 6-page PDF, type 1-2, 4-6.'],
      ['Does my original PDF change?', 'No. You get a new file.'],
    ],
  },
  {
    slug: 'jpg-to-pdf', cat: 'pdf', kind: 'images-to-pdf', popular: true,
    name: 'JPG / Photos to PDF', hi: 'फोटो से PDF',
    title: 'JPG to PDF Online Free – Many Photos, One PDF',
    desc: 'Turn phone photos of documents into a single A4 PDF. Reorder pages, choose margins.',
    kw: ['jpg to pdf', 'image to pdf', 'photo to pdf', 'png to pdf', 'scan'],
    steps: ['Choose one or more photos.', 'Use the arrows to put them in order.', 'Pick the page size, margin and quality.', 'Press Make PDF. The file downloads by itself.'],
    faq: [
      ['Can I join many photos?', 'Yes. Each photo becomes one page of the PDF.'],
      ['The PDF is too big. What can I do?', 'Pick Smaller file under Quality, or continue with Compress to KB.'],
    ],
  },
  {
    slug: 'rotate-pdf', cat: 'pdf', kind: 'pdf-rotate',
    name: 'Rotate PDF', hi: 'PDF घुमाएं',
    title: 'Rotate PDF Online Free and Save It',
    desc: 'Fix sideways or upside-down scanned pages. Rotate every page or only the pages you choose.',
    kw: ['rotate pdf', 'turn pdf', 'sideways', 'upside down', 'landscape'],
    steps: ['Choose your PDF.', 'Choose which way to turn it.', 'Type the pages, or leave it blank to turn them all.', 'Press Rotate & download.'],
    faq: [
      ['Does the rotation stay saved?', 'Yes. The downloaded PDF opens the right way up.'],
      ['Does the quality drop?', 'No. The pages are only turned, not changed.'],
    ],
  },
  {
    slug: 'pdf-to-jpg', cat: 'pdf', kind: 'pdf-to-jpg',
    name: 'PDF to JPG', hi: 'PDF से फोटो',
    title: 'PDF to JPG Online Free – Every Page as an Image',
    desc: 'Convert every PDF page to a high-quality JPG. Download one page or all as ZIP.',
    kw: ['pdf to jpg', 'pdf to image', 'pdf to png', 'extract images'],
    steps: ['Choose your PDF.', 'Choose the quality: normal, high or print.', 'Download the page you want, or all of them in a ZIP.'],
    faq: [
      ['Which quality should I pick?', 'High (150 dpi) is good for reading and sending. Pick 300 dpi to print.'],
      ['Can I convert just one page?', 'Yes. Download only the page you need.'],
    ],
  },

  // ---------- Business ----------
  {
    slug: 'gst-invoice-generator', cat: 'business', kind: 'gst-invoice', popular: true,
    name: 'GST Invoice Generator', hi: 'GST बिल बनाएं',
    desc: 'Make a proper GST tax invoice PDF with CGST/SGST or IGST, HSN codes and amount in words. Your details are remembered on this device.',
    kw: ['gst bill', 'invoice', 'tax invoice', 'bill format', 'hsn', 'cgst sgst igst'],
  },
  {
    slug: 'upi-qr-generator', cat: 'business', kind: 'upi-qr', popular: true,
    name: 'UPI QR Code Generator', hi: 'UPI QR कोड',
    desc: 'Create a UPI payment QR for your shop with your UPI ID, name and optional fixed amount. Works with GPay, PhonePe, Paytm, BHIM.',
    kw: ['upi', 'qr', 'payment qr', 'gpay', 'phonepe', 'paytm', 'shop qr'],
  },

  {
    slug: 'rent-receipt-generator', cat: 'business', kind: 'rent-receipt', popular: true,
    name: 'Rent Receipt Generator', hi: 'किराया रसीद',
    title: 'Rent Receipt Generator for HRA – Free PDF, No Sign-up',
    desc: 'Make monthly rent receipts for your HRA proof, up to a full year in one PDF, with amount in words and space for the landlord signature. Free, runs on your device.',
    kw: ['rent receipt', 'hra', 'house rent receipt', 'kiraya raseed', 'rent slip', 'bhada pavti'],
    steps: ['Enter your name, your landlord name and the address.', 'Enter the rent and choose the months.', 'Download the PDF. Each page has three receipts.', 'Print them and get them signed by your landlord.'],
  },

  // ---------- Calculators ----------
  {
    slug: 'solar-calculator', cat: 'calc', kind: 'solar', popular: true,
    name: 'Solar Calculator (Nagpur & Wardha)', hi: 'सोलर कैलकुलेटर',
    title: 'Solar Calculator: kW Size & Units Per Day, Month, Year',
    desc: 'See how many units 1kW, 2kW, 3kW, 3.3kW, 3.5kW and 4kW solar makes per day, month and year in Nagpur and Wardha, and what size to put on a house from its light bill.',
    kw: ['solar', 'solar calculator', 'solar panel', 'kw', 'units', '3kw', 'solar nagpur', 'solar wardha', 'pm surya ghar', 'subsidy', 'inverter', 'waaree', 'adani', 'polycab', 'dcr', 'सोलर'],
    steps: ['Choose Nagpur or Wardha.', 'Type the average units per month from the light bill.', 'Pick the panel. You get the kW, number of panels, a matching inverter, units and subsidy.', 'Open "Units sheet" for the full 1 kW to 4 kW table, or send the estimate to the customer on WhatsApp.'],
    faq: [
      ['1 kW solar panel se kitne unit bante hai? (Nagpur, Wardha)', 'Lagbhag 3.8 unit roz, 115 unit mahine me aur 1,375 unit saal me, normal ghar pe. Saaf panel aur bina shadow ke 4.1 unit roz (lagbhag 1,495 saal me). March me sabse zyada aur July me sabse kam, lagbhag aadhe.'],
      ['3 kW solar system kitne unit banata hai?', 'Nagpur ya Wardha me normal ghar pe lagbhag 11.3 unit roz, 344 unit mahine me aur 4,125 unit saal me.'],
      ['Ghar pe kitne kW ka solar lagana chahiye?', 'Bill ke 12 mahine ke average units ko 115 se bhag do. 230 unit mahina ho to lagbhag 2 kW, 345 unit ho to lagbhag 3 kW. Phir sanctioned load aur roof ki jagah dekho.'],
      ['kW aur unit me kya fark hai?', 'kW system ka size hai, yani ek waqt me kitni power. Unit (kWh) bani hui bijli hai, jo bill me aati hai. 1 kW poori power pe 1 ghanta chale to 1 unit.'],
      ['3.3 kW aur 3.5 kW kyu bolte hai?', 'Ye panel ki ginti se aata hai. 6 panel × 555 W = 3.33 kW, aur 6 panel × 585 W = 3.51 kW.'],
      ['3.6 kW inverter pe kitne kW ke panel laga sakte hai?', 'Polycab PSIS-3K6 ke datasheet me PV limit 150% hai, yani 5.4 kW tak. Iske saath string voltage bhi 550 V ke andar rehna chahiye. Inverter check tab dono dekh leta hai.'],
      ['DCR aur Non-DCR me kya fark hai?', 'DCR panel me cell aur panel dono India me bane hote hai. PM Surya Ghar ki subsidy ke liye DCR panel chahiye. Non-DCR sasta hota hai par uspe ye subsidy nahi milti.'],
      ['PM Surya Ghar me kitni subsidy milti hai?', 'Ghar ke connection pe 1 kW pe ₹30,000, 2 kW pe ₹60,000 aur 3 kW ya usse upar pe ₹78,000. Final amount approval pe depend karta hai, pmsuryaghar.gov.in pe confirm karo.'],
      ['Light jaane pe solar chalega?', 'On-grid inverter light jaate hi band ho jata hai, taaki line pe kaam karne wale ko current na lage. Light jaane pe bhi chahiye to hybrid inverter aur battery lagti hai.'],
      ['Where do the units come from?', 'From PVGIS, the European Commission solar model, using 2005 to 2023 weather for Nagpur and Wardha, south facing panels at 20 degrees. They are estimates: dust, shadow and the year\'s weather change the real number.'],
    ],
  },
  {
    slug: 'income-tax-calculator', cat: 'calc', kind: 'income-tax', popular: true,
    name: 'Income Tax Calculator 2026-27', hi: 'इनकम टैक्स कैलकुलेटर',
    title: 'Income Tax Calculator 2026-27 – New vs Old Regime',
    desc: 'See your income tax for tax year 2026-27 in the new and the old regime side by side, and which one costs you less. For salaried people, free.',
    kw: ['income tax', 'tax calculator', 'new regime', 'old regime', 'salary tax', '2026-27'],
    steps: ['Enter your gross salary for the year.', 'Enter the deductions you can claim in the old regime.', 'Compare the two numbers. The result updates as you type.'],
  },
  {
    slug: 'age-calculator', cat: 'calc', kind: 'age', popular: true,
    name: 'Age Calculator (as on date)', hi: 'आयु कैलकुलेटर',
    desc: 'Exact age in years, months and days on any date. Check exam age limits such as "age as on 01-08-2026" in one step.',
    kw: ['age calculator', 'age as on', 'date of birth', 'age limit', 'eligibility', 'dob'],
  },
  {
    slug: 'cgpa-to-percentage', cat: 'calc', kind: 'cgpa',
    name: 'CGPA to Percentage', hi: 'CGPA से प्रतिशत',
    desc: 'Convert CGPA to percentage (CBSE ×9.5 or your university formula) and percentage back to CGPA.',
    kw: ['cgpa', 'sgpa', 'percentage', 'cbse', '9.5', 'gpa', 'marks'],
  },
  {
    slug: 'emi-calculator', cat: 'calc', kind: 'emi', popular: true,
    name: 'EMI Calculator', hi: 'EMI कैलकुलेटर',
    desc: 'Monthly EMI, total interest and year-wise schedule for home, car, bike and personal loans.',
    kw: ['emi', 'loan', 'home loan', 'car loan', 'interest'],
  },
  {
    slug: 'gst-calculator', cat: 'calc', kind: 'gst-calc',
    name: 'GST Calculator', hi: 'GST कैलकुलेटर',
    desc: 'Add or remove GST at the current 5%, 18% and 40% rates, plus the special rates for gold, diamonds and bricks, with CGST/SGST split.',
    kw: ['gst', 'tax', 'inclusive', 'exclusive', 'cgst', 'sgst', 'new gst rates', '40%'],
    faq: [
      ['What are the GST rates now?', 'Most goods and services are taxed at 5% or 18%. Luxury goods such as large cars, along with aerated drinks, pan masala and tobacco, are at 40%. Many essentials are nil or exempt.'],
      ['Are the 12% and 28% GST rates gone?', 'For almost everything, yes. Most items moved out of 12% and 28% on 22 September 2025, and 28% ended fully on 1 February 2026 when tobacco and pan masala moved to 40% and biris to 18%. 12% remains for building bricks, fly ash bricks and blocks, and earthen or roofing tiles when input tax credit is claimed. The rate for these without input tax credit is 6%.'],
      ['Which special rates are still in use?', '3% on gold, silver and jewellery, 1.5% on cut and polished diamonds, and 0.25% on rough diamonds and precious stones. Check the rate for your HSN code on the CBIC website before you bill.'],
    ],
  },
  {
    slug: 'sip-calculator', cat: 'calc', kind: 'sip',
    name: 'SIP Calculator', hi: 'SIP कैलकुलेटर',
    desc: 'Estimate mutual fund SIP returns with optional yearly step-up. Indian lakh/crore format.',
    kw: ['sip', 'mutual fund', 'returns', 'investment', 'step up'],
  },

  // ---------- Text ----------
  {
    slug: 'marathi-biodata-maker', cat: 'text', kind: 'biodata', popular: true,
    name: 'Marriage Biodata Maker', hi: 'लग्नाचा बायोडाटा',
    title: 'Marathi Biodata Maker for Marriage – Free PDF & JPG',
    desc: 'Make a marriage biodata in Marathi, Hindi or English with your photo, and download it as a PDF to print or a JPG for WhatsApp. Free, nothing is uploaded.',
    kw: ['biodata maker', 'marathi biodata', 'marriage biodata', 'lagna biodata', 'shadi biodata', 'parichay patra'],
    steps: ['Choose the language.', 'Fill in the details. Empty fields are left out.', 'Add a photo if you like and pick a colour.', 'Download the PDF to print or the JPG for WhatsApp.'],
  },
  {
    slug: 'word-counter', cat: 'text', kind: 'word-count',
    name: 'Word Counter (Hindi, Marathi, English)', hi: 'शब्द गिनें',
    desc: 'Count words, characters, sentences and reading time. Correctly counts Devanagari text.',
    kw: ['word count', 'character count', 'hindi', 'marathi', 'letters'],
  },
  {
    slug: 'json-formatter', cat: 'text', kind: 'json',
    name: 'JSON Formatter & Validator', hi: 'JSON फॉर्मेटर',
    desc: 'Pretty-print, minify and validate JSON with exact error position.',
    kw: ['json', 'format', 'beautify', 'validate', 'minify', 'developer'],
  },
  {
    slug: 'qr-code-generator', cat: 'text', kind: 'qr',
    name: 'QR Code Generator', hi: 'QR कोड बनाएं',
    desc: 'Make a QR code for any link, text, phone number or Wi-Fi. Download PNG.',
    kw: ['qr', 'qr code', 'link', 'wifi', 'barcode'],
  },
  ...VIDEO_TOOLS,
];

export const bySlug = (s: string) => TOOLS.find((t) => t.slug === s)!;
export const inCat = (c: Cat) => TOOLS.filter((t) => t.cat === c);
export const searchIndex = () => TOOLS.map((t) => ({ s: t.slug, n: t.name, h: t.hi, c: t.cat, k: t.kw.join(' '), p: t.popular ? 1 : 0, i: toolIcon(t) }));
