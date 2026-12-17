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
  'pdf-rotate': 'rotate', age: 'cake', cgpa: 'grad',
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
  /** Title shown in Google. Written the way people search. */
  title?: string;
  /** Size family, for the "other sizes" switcher. */
  group?: 'kb' | 'kb-up' | 'pdf-kb';
  kbVal?: number;
};

/** Google title: short, starts with the words people type, ends with the brand if it fits. */
export function seoTitle(t: Tool) {
  const base = t.title ?? `${t.name} Online Free – No Upload`;
  return base.length <= 52 ? `${base} | ZutPat` : base;
}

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
    title: `${exam} ${what} Size – Resize to ${w}×${h} px, ${minKB}–${maxKB} KB`,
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

const kbLabel = (kb: number) => (kb >= 1024 ? `${kb / 1024} MB` : `${kb} KB`);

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

  // ---------- Image ----------
  {
    slug: 'image-compressor', cat: 'image', kind: 'image', popular: true,
    name: 'Image Compressor (to exact KB)', hi: 'फोटो कंप्रेस',
    desc: 'Set a maximum size in KB and get the best-quality JPG or WebP that fits. Batch-friendly, private, instant.',
    cfg: { maxKB: 100, format: 'image/jpeg', showDims: true, showKB: true, showFormat: true, outName: 'compressed' },
    kw: ['compress', 'reduce', 'kb', 'optimize', 'jpg', 'png'],
  },
  kbPage(10), kbPage(20, true), kbPage(30), kbPage(40), kbPage(50, true), kbPage(100), kbPage(150), kbPage(200), kbPage(300), kbPage(500),
  upPage(20), upPage(50), upPage(100), upPage(200),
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
  pdfKb('50KB', 50), pdfKb('100KB', 100, true), pdfKb('200KB', 200), pdfKb('300KB', 300), pdfKb('500KB', 500), pdfKb('1MB', 1024),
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
