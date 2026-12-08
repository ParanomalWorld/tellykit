// Single source of truth. Every page, the search index, the sitemap and
// category listings are generated from this file. Add a tool = add an entry.

export type Cat = 'exam' | 'image' | 'pdf' | 'business' | 'calc' | 'text';

export const CATS: Record<Cat, { name: string; short: string; hi: string; icon: string; color: string; blurb: string }> = {
  exam: { name: 'Exam & Govt Form Photos', short: 'Form Photos', hi: 'सरकारी फॉर्म फोटो', icon: 'id', color: 'var(--blue)', blurb: 'Exact-size photo and signature for SSC, IBPS, UPSC, NEET, RRB, PAN and MPSC forms.' },
  pdf: { name: 'PDF Tools', short: 'PDF', hi: 'PDF टूल्स', icon: 'file', color: 'var(--red)', blurb: 'Compress to a KB limit, merge, split, photos to PDF and PDF to JPG.' },
  image: { name: 'Image Tools', short: 'Images', hi: 'फोटो टूल्स', icon: 'image', color: 'var(--violet)', blurb: 'Compress to an exact KB, resize in pixels, convert JPG, PNG and WebP.' },
  business: { name: 'Business Tools', short: 'Business', hi: 'बिज़नेस', icon: 'receipt', color: 'var(--amber)', blurb: 'GST invoices and UPI payment QR codes for shops and freelancers.' },
  calc: { name: 'Calculators', short: 'Calculators', hi: 'कैलकुलेटर', icon: 'calc', color: 'var(--green)', blurb: 'EMI, GST and SIP calculators with lakh/crore formatting.' },
  text: { name: 'Text & Developer', short: 'Text & Dev', hi: 'टेक्स्ट', icon: 'type', color: 'var(--teal)', blurb: 'Hindi/Marathi word counter, JSON formatter and QR code maker.' },
};

const KIND_ICON: Record<string, string> = {
  'pdf-merge': 'merge', 'pdf-split': 'scissors', 'pdf-compress': 'shrink', 'pdf-to-jpg': 'image', 'images-to-pdf': 'file-plus',
  'pdf-rotate': 'rotate', age: 'cake', cgpa: 'percent',
  'gst-invoice': 'receipt', 'upi-qr': 'qr', qr: 'qr', emi: 'calc', 'gst-calc': 'percent', sip: 'trend', 'word-count': 'type', json: 'braces',
};
export function toolIcon(t: Tool) {
  if (t.kind === 'image') return t.cfg?.stamp ? 'stamp' : t.cat === 'exam' ? (/signature/.test(t.slug) ? 'pen' : /thumb/.test(t.slug) ? 'thumb' : 'id') : /convert/.test(t.slug) ? 'refresh' : /resizer/.test(t.slug) ? 'resize' : 'shrink';
  return KIND_ICON[t.kind] || 'grid';
}

export type ImageCfg = {
  w?: number; h?: number;          // target pixels (both set = fixed size)
  minKB?: number; maxKB?: number;  // target file size range
  format?: 'image/jpeg' | 'image/png' | 'image/webp';
  lockDims?: boolean;              // portal requires exact pixels
  showDims?: boolean; showKB?: boolean; showFormat?: boolean;
  outName?: string;
  stamp?: boolean;                 // print name + date strip under the photo
};

export type Tool = {
  slug: string;
  name: string;
  hi: string;
  desc: string;
  cat: Cat;
  kind:
    | 'image' | 'pdf-merge' | 'pdf-split' | 'pdf-compress' | 'pdf-to-jpg' | 'images-to-pdf'
    | 'gst-invoice' | 'upi-qr' | 'qr' | 'emi' | 'gst-calc' | 'sip' | 'word-count' | 'json' | 'pdf-rotate' | 'age' | 'cgpa';
  cfg?: any;
  kw: string[];
  popular?: boolean;
  note?: string; // shown above tool (e.g. "verify with latest notification")
  steps?: string[];
  faq?: [string, string][];
};

const VERIFY = 'Sizes below match the commonly published requirements. Always cross-check with the latest official notification — every field is editable.';

function exam(
  slug: string, exam: string, what: 'Photo' | 'Signature' | 'Thumb Impression',
  w: number, h: number, minKB: number, maxKB: number, extraKw: string[] = [], popular = false,
): Tool {
  const hiWhat = what === 'Photo' ? 'फोटो' : what === 'Signature' ? 'हस्ताक्षर' : 'अंगूठा निशान';
  return {
    slug, cat: 'exam', kind: 'image', popular,
    name: `${exam} ${what} Resizer`,
    hi: `${exam} ${hiWhat} साइज`,
    desc: `Resize your ${what.toLowerCase()} for the ${exam} form to ${w}×${h} px and ${minKB}–${maxKB} KB JPG in one click. Works offline, nothing is uploaded.`,
    cfg: { w, h, minKB, maxKB, format: 'image/jpeg', lockDims: true, showDims: true, showKB: true, outName: `${slug}` } as ImageCfg,
    kw: [exam.toLowerCase(), what.toLowerCase(), `${exam} ${what} size`.toLowerCase(), 'form', 'resize', 'kb', ...extraKw],
    note: VERIFY,
    steps: [
      `Take a clear ${what === 'Photo' ? 'passport-style photo on a light background' : what === 'Signature' ? 'photo of your signature in black ink on white paper' : 'photo of your left thumb impression on white paper'}.`,
      'Drop it in the box above (or tap to choose from your phone gallery).',
      'Use Zoom and Move to frame it. The size in KB is adjusted automatically.',
      `Download the JPG — it is ${w}×${h} px and between ${minKB}–${maxKB} KB, ready to upload.`,
    ],
    faq: [
      [`What is the ${exam} ${what.toLowerCase()} size?`, `Commonly ${w}×${h} pixels, JPG/JPEG, between ${minKB} KB and ${maxKB} KB. Check your exam's latest notification; you can edit every value in this tool.`],
      ['Is my photo uploaded to any server?', 'No. Everything runs inside your browser. Your photo never leaves your phone or computer.'],
      [`The portal says my file is too small. What do I do?`, `ZutPat guarantees the file is at least ${minKB} KB by adding invisible padding to the JPG — the picture is unchanged and portals accept it.`],
    ],
  };
}

function kbPage(kb: number, popular = false): Tool {
  return {
    slug: `resize-image-to-${kb}kb`, cat: 'image', kind: 'image', popular,
    name: `Resize Image to ${kb} KB`, hi: `फोटो ${kb} KB में`,
    desc: `Compress any JPG, PNG or photo to under ${kb} KB without losing visible quality. Free, instant, no upload.`,
    cfg: { maxKB: kb, minKB: Math.max(1, Math.round(kb * 0.6)), format: 'image/jpeg', showDims: true, showKB: true, outName: `image-${kb}kb` } as ImageCfg,
    kw: [`${kb}kb`, `${kb} kb`, 'compress', 'reduce size', 'photo', 'image'],
    faq: [
      [`How do I reduce photo size to ${kb} KB?`, `Drop your photo above. ZutPat finds the best JPG quality that keeps it under ${kb} KB, and shrinks the dimensions only if needed.`],
      ['Will the quality drop?', 'It keeps the highest quality that fits. For very large photos, reducing width/height first often looks better than heavy compression.'],
    ],
  };
}

function pdfKb(label: string, kb: number, popular = false): Tool {
  return {
    slug: `compress-pdf-to-${label.toLowerCase()}`, cat: 'pdf', kind: 'pdf-compress', popular,
    name: `Compress PDF to ${label}`, hi: `PDF ${label} में`,
    desc: `Reduce a scanned PDF to under ${label} for government portals and email. Runs in your browser — no upload.`,
    cfg: { targetKB: kb },
    kw: [label.toLowerCase(), 'compress pdf', 'reduce pdf size', 'pdf kb'],
  };
}

export const TOOLS: Tool[] = [
  // ---------- Exam / Government form photos ----------
  exam('ssc-photo-resizer', 'SSC', 'Photo', 276, 354, 20, 50, ['cgl', 'chsl', 'mts', 'gd'], true),
  exam('ssc-signature-resizer', 'SSC', 'Signature', 315, 157, 10, 20, ['cgl', 'chsl', 'mts', 'gd'], true),
  exam('ibps-photo-resizer', 'IBPS', 'Photo', 200, 230, 20, 50, ['po', 'clerk', 'rrb', 'bank'], true),
  exam('ibps-signature-resizer', 'IBPS', 'Signature', 140, 60, 10, 20, ['po', 'clerk', 'bank']),
  exam('ibps-thumb-resizer', 'IBPS', 'Thumb Impression', 240, 240, 20, 50, ['left thumb', 'bank']),
  exam('sbi-photo-resizer', 'SBI', 'Photo', 200, 230, 20, 50, ['po', 'clerk', 'bank']),
  exam('sbi-signature-resizer', 'SBI', 'Signature', 140, 60, 10, 20, ['po', 'clerk', 'bank']),
  exam('upsc-photo-resizer', 'UPSC', 'Photo', 500, 500, 20, 300, ['ias', 'cse', 'nda', 'cds']),
  exam('upsc-signature-resizer', 'UPSC', 'Signature', 500, 500, 20, 300, ['ias', 'cse', 'nda', 'cds']),
  exam('neet-photo-resizer', 'NEET', 'Photo', 350, 450, 10, 200, ['nta', 'medical', 'jee', 'cuet'], true),
  exam('neet-signature-resizer', 'NEET', 'Signature', 350, 150, 4, 30, ['nta', 'jee', 'cuet']),
  exam('rrb-photo-resizer', 'Railway RRB', 'Photo', 240, 320, 30, 70, ['ntpc', 'group d', 'alp', 'railway']),
  exam('rrb-signature-resizer', 'Railway RRB', 'Signature', 140, 60, 30, 70, ['ntpc', 'group d', 'railway']),
  exam('pan-card-photo-resizer', 'PAN Card', 'Photo', 197, 276, 5, 50, ['nsdl', 'utiitsl', '3.5x2.5', '200 dpi'], true),
  exam('pan-card-signature-resizer', 'PAN Card', 'Signature', 354, 157, 5, 50, ['nsdl', 'utiitsl', '200 dpi']),
  exam('mpsc-photo-resizer', 'MPSC', 'Photo', 276, 354, 5, 50, ['maharashtra', 'police bharti', 'talathi']),
  exam('mpsc-signature-resizer', 'MPSC', 'Signature', 315, 157, 5, 50, ['maharashtra', 'police bharti', 'talathi']),
  {
    slug: 'name-and-date-on-photo', cat: 'exam', kind: 'image', popular: true,
    name: 'Name & Date on Photo', hi: 'फोटो पर नाम और तारीख',
    desc: 'Add your name and the date the photo was taken below your passport photo, as UPSC, NDA, CDS and many state forms ask, then fit it to the KB limit.',
    cfg: { w: 350, h: 450, minKB: 20, maxKB: 300, format: 'image/jpeg', showDims: true, showKB: true, stamp: true, outName: 'photo-name-date' },
    kw: ['name and date on photo', 'date on photo', 'upsc photo', 'nda', 'cds', 'name below photo', 'photo with name'],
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

  // ---------- Image ----------
  {
    slug: 'image-compressor', cat: 'image', kind: 'image', popular: true,
    name: 'Image Compressor (to exact KB)', hi: 'फोटो कंप्रेस',
    desc: 'Set a maximum size in KB and get the best-quality JPG or WebP that fits. Batch-friendly, private, instant.',
    cfg: { maxKB: 100, format: 'image/jpeg', showDims: true, showKB: true, showFormat: true, outName: 'compressed' },
    kw: ['compress', 'reduce', 'kb', 'optimize', 'jpg', 'png'],
  },
  kbPage(20, true), kbPage(50, true), kbPage(100), kbPage(200),
  {
    slug: 'image-resizer', cat: 'image', kind: 'image',
    name: 'Image Resizer (pixels)', hi: 'फोटो रिसाइज़',
    desc: 'Change width and height in pixels, crop to fit or pad with white. JPG, PNG or WebP output.',
    cfg: { w: 1080, h: 1080, format: 'image/jpeg', showDims: true, showFormat: true, outName: 'resized' },
    kw: ['resize', 'pixels', 'width', 'height', 'crop', 'instagram'],
  },
  {
    slug: 'image-converter', cat: 'image', kind: 'image',
    name: 'Image Converter (JPG / PNG / WebP)', hi: 'फोटो फॉर्मेट बदलें',
    desc: 'Convert PNG to JPG, JPG to PNG, WebP to JPG and more. Transparent areas become white for JPG.',
    cfg: { format: 'image/png', showFormat: true, outName: 'converted' },
    kw: ['convert', 'png to jpg', 'jpg to png', 'webp to jpg', 'format'],
  },

  // ---------- PDF ----------
  {
    slug: 'pdf-compressor', cat: 'pdf', kind: 'pdf-compress', popular: true,
    name: 'PDF Compressor (to KB)', hi: 'PDF कंप्रेस',
    desc: 'Shrink scanned PDFs to a target size in KB — ideal for marksheets, certificates and portal uploads.',
    cfg: { targetKB: 500 }, kw: ['compress pdf', 'reduce pdf', 'pdf size', 'kb', 'mb'],
  },
  pdfKb('100KB', 100, true), pdfKb('200KB', 200), pdfKb('500KB', 500), pdfKb('1MB', 1024),
  {
    slug: 'merge-pdf', cat: 'pdf', kind: 'pdf-merge', popular: true,
    name: 'Merge PDF', hi: 'PDF जोड़ें',
    desc: 'Combine multiple PDFs into one, in the order you choose. Files never leave your device.',
    kw: ['merge', 'combine', 'join pdf', 'add pdf'],
  },
  {
    slug: 'split-pdf', cat: 'pdf', kind: 'pdf-split',
    name: 'Split PDF / Extract Pages', hi: 'PDF पेज अलग करें',
    desc: 'Pick pages like 1-3, 5 and save them as a new PDF, or split every page into a separate file.',
    kw: ['split', 'extract pages', 'remove pages', 'separate'],
  },
  {
    slug: 'jpg-to-pdf', cat: 'pdf', kind: 'images-to-pdf', popular: true,
    name: 'JPG / Photos to PDF', hi: 'फोटो से PDF',
    desc: 'Turn phone photos of documents into a single A4 PDF. Reorder pages, choose margins.',
    kw: ['jpg to pdf', 'image to pdf', 'photo to pdf', 'png to pdf', 'scan'],
  },
  {
    slug: 'rotate-pdf', cat: 'pdf', kind: 'pdf-rotate',
    name: 'Rotate PDF', hi: 'PDF घुमाएं',
    desc: 'Fix sideways or upside-down scanned pages. Rotate every page or only the pages you choose.',
    kw: ['rotate pdf', 'turn pdf', 'sideways', 'upside down', 'landscape'],
  },
  {
    slug: 'pdf-to-jpg', cat: 'pdf', kind: 'pdf-to-jpg',
    name: 'PDF to JPG', hi: 'PDF से फोटो',
    desc: 'Convert every PDF page to a high-quality JPG. Download one page or all as ZIP.',
    kw: ['pdf to jpg', 'pdf to image', 'pdf to png', 'extract images'],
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

  // ---------- Calculators ----------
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
    desc: 'Add or remove GST at 5%, 12%, 18%, 28% (or any rate) with CGST/SGST split.',
    kw: ['gst', 'tax', 'inclusive', 'exclusive', 'cgst', 'sgst'],
  },
  {
    slug: 'sip-calculator', cat: 'calc', kind: 'sip',
    name: 'SIP Calculator', hi: 'SIP कैलकुलेटर',
    desc: 'Estimate mutual fund SIP returns with optional yearly step-up. Indian lakh/crore format.',
    kw: ['sip', 'mutual fund', 'returns', 'investment', 'step up'],
  },

  // ---------- Text ----------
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
];

export const bySlug = (s: string) => TOOLS.find((t) => t.slug === s)!;
export const inCat = (c: Cat) => TOOLS.filter((t) => t.cat === c);
export const searchIndex = () => TOOLS.map((t) => ({ s: t.slug, n: t.name, h: t.hi, c: t.cat, k: t.kw.join(' '), p: t.popular ? 1 : 0, i: toolIcon(t) }));
