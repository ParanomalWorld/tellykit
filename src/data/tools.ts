// Single source of truth. Every page, the search index, the sitemap and
// category listings are generated from this file. Add a tool = add an entry.

export type Cat = 'exam' | 'image' | 'pdf' | 'business' | 'calc' | 'text';

export const CATS: Record<Cat, { name: string; short: string; hi: string; icon: string; color: string; blurb: string }> = {
  exam: { name: 'Exam & Govt Form Photos', short: 'Form Photos', hi: 'सरकारी फॉर्म फोटो', icon: 'id', color: 'var(--blue)', blurb: 'Exact-size photo and signature for SSC, IBPS, UPSC, NEET, RRB, PAN and MPSC forms.' },
  pdf: { name: 'PDF Tools', short: 'PDF', hi: 'PDF टूल्स', icon: 'file', color: 'var(--red)', blurb: 'Compress to a KB limit, merge, split, photos to PDF and PDF to JPG.' },
  image: { name: 'Image Tools', short: 'Images', hi: 'फोटो टूल्स', icon: 'image', color: 'var(--violet)', blurb: 'Compress to an exact KB, resize in pixels, convert JPG, PNG and WebP.' },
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
    | 'gst-invoice' | 'upi-qr' | 'qr' | 'emi' | 'gst-calc' | 'sip' | 'word-count' | 'json' | 'pdf-rotate' | 'age' | 'cgpa'
    | 'rejection-checker' | 'form-kit' | 'print-sheet' | 'sign-clean' | 'rent-receipt' | 'income-tax' | 'biodata' | 'solar';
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
  { ...exam('mht-cet-photo-resizer', 'MHT-CET', 'Photo', 350, 450, 15, 50, ['mht cet', 'cet', 'mhcet', 'maharashtra', 'pcm', 'pcb'], true), note: 'These values fit the sizes published for the MHT-CET 2026 form. Check the 2027 brochure from the CET Cell when it is out. Every field is editable.' },
  { ...exam('mht-cet-signature-resizer', 'MHT-CET', 'Signature', 280, 120, 5, 20, ['mht cet', 'cet', 'mhcet', 'maharashtra', 'pcm', 'pcb']), note: 'These values fit the sizes published for the MHT-CET 2026 form. Check the 2027 brochure from the CET Cell when it is out. Every field is editable.' },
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
];

export const bySlug = (s: string) => TOOLS.find((t) => t.slug === s)!;
export const inCat = (c: Cat) => TOOLS.filter((t) => t.cat === c);
export const searchIndex = () => TOOLS.map((t) => ({ s: t.slug, n: t.name, h: t.hi, c: t.cat, k: t.kw.join(' '), p: t.popular ? 1 : 0, i: toolIcon(t) }));
