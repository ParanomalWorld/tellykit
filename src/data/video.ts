// Transcript, summary and speech-to-text tools. Added to the main registry in tools.ts.
import type { Tool } from './tools';

export type TranscriptCfg = {
  /** How the words get in. */
  source: 'youtube' | 'text' | 'file' | 'audio' | 'video';
  /** Which result opens first. */
  tab: 'transcript' | 'summary' | 'article' | 'map' | 'quiz' | 'translate';
  /** Start with the times hidden. */
  times?: boolean;
};

const YT_STEPS = [
  'Paste the YouTube link and press Open video. The video opens on the page.',
  'Press Open YouTube. Under the video press ...more, then Show transcript.',
  'Select the whole transcript, copy it and paste it into the box.',
];
const WHERE: [string, string] = ['Is my transcript uploaded anywhere?', 'No. The transcript is cleaned, summarised and saved inside your browser. The video itself plays from YouTube, so YouTube knows it was opened, the same as on its own site.'];
const NO_BUTTON: [string, string] = ['Why is there no Show transcript button?', 'The owner may have turned captions off, or YouTube may not have made them yet. If you have the recording yourself, use Video to Text on ZutPat to write the transcript from its sound.'];
const PHONE: [string, string] = ['Does it work on a phone?', 'Yes, but copying is easier on a computer. The YouTube app does not let you copy a transcript, so open the video in your browser and choose Desktop site from the browser menu.'];
const RIGHTS: [string, string] = ['Can I publish the text?', "The words belong to the video's owner. Notes for your own study are normally fine. Ask the owner before you publish their words as your own article."];
const MODEL: [string, string] = ['Is my recording uploaded anywhere?', 'No. The speech reader is downloaded to your browser and works there, so the recording never leaves your device. That makes it safe for meetings, interviews and private voice notes.'];
const SPEED: [string, string] = ['How long does it take?', 'It depends on your phone or computer. A newer laptop is usually much faster than a phone. The page shows the time left, and for English the Fast setting is the quickest. Keep the tab open while it works.'];
const LANGS: [string, string] = ['Which languages does it understand?', 'You can pick from 25, including Hindi, Marathi, Tamil, Telugu, Bengali, Gujarati and English. English is the most accurate. Hindi and Marathi always use the Best setting, which is a 249 MB download the first time. Check names and numbers.'];

export const VIDEO_TOOLS: Tool[] = [
  {
    slug: 'youtube-transcript-generator', cat: 'video', kind: 'transcript', popular: true,
    name: 'YouTube Transcript Generator', hi: 'YouTube वीडियो की ट्रांसक्रिप्ट',
    title: 'YouTube Transcript Generator – Free, Copy or Download',
    desc: 'Turn a YouTube video into clean text. Open the link, paste its transcript, then search it, copy it or download TXT, SRT, VTT or Excel. Free, no sign-up.',
    cfg: { source: 'youtube', tab: 'transcript' } satisfies TranscriptCfg,
    kw: ['youtube', 'transcript', 'youtube transcript', 'script', 'video to text', 'captions', 'subtitles', 'link', 'download transcript', 'yt'],
    steps: [...YT_STEPS, 'Show or hide the times, search for a word, then copy the text or download it as TXT, SRT, VTT or CSV.'],
    faq: [
      ['How do I get the transcript of a YouTube video?', 'Paste the link above and press Open video. ZutPat takes you to the video, where you press Show transcript and copy it. Paste it back here and ZutPat turns it into clean text with working times.'],
      ['Can I get the script without copying it?', 'Yes. Open any video here, then drag the ZutPat script button to your bookmarks bar. You only do it once. After that, click it on any YouTube video that has a transcript and the text opens here by itself.'],
      ['Why can ZutPat not fetch it from the link alone?', 'YouTube does not let other websites fetch transcripts automatically. The button works because it reads the transcript on the page you have open, only when you click it.'],
      ['Can I get it without the times?', 'Yes. Untick Show times, and tick Paragraphs if you want it to read like an article. Copy and TXT follow what you see.'],
      ['Can I jump to a line in the video?', 'Yes. Press the time beside any line and the video plays from there.'],
      NO_BUTTON, PHONE, WHERE,
    ],
  },
  {
    slug: 'youtube-video-summarizer', cat: 'video', kind: 'transcript', popular: true,
    name: 'YouTube Video Summarizer', hi: 'YouTube वीडियो का सारांश',
    title: 'YouTube Video Summarizer – Free Key Points with Times',
    desc: 'Read the key points of a long YouTube video in a minute. Every point has its time, so you can jump straight to that part. Free, no sign-up.',
    cfg: { source: 'youtube', tab: 'summary' } satisfies TranscriptCfg,
    kw: ['youtube', 'summary', 'summarize', 'summarise', 'youtube summary', 'key points', 'short notes', 'video summary', 'lecture', 'yt'],
    steps: [...YT_STEPS, 'Read the key points, main topics and part by part summary. Press a time to watch that part.'],
    faq: [
      ['How does the summary work?', "ZutPat finds the sentences that carry the most of what the speaker talks about, taking some from every part of the video. They are the speaker's own words, so nothing is made up."],
      ['Can I get a summary in new words?', 'Yes, in two ways. Chrome on many computers has its own AI, and a button appears when yours does. In any browser you can also copy the transcript with a ready question and paste it into the AI app you already use.'],
      ['Does it work for long lectures?', 'Yes. Choose Long for more points. Videos with enough speech are also split into parts, each with its own points.'],
      ['Which languages work?', 'It works best in English, Hindi and Marathi, and gives useful results in most others. The summary is in the language of the transcript.'],
      NO_BUTTON, PHONE, WHERE,
    ],
  },
  {
    slug: 'youtube-video-to-notes', cat: 'video', kind: 'transcript', popular: true,
    name: 'YouTube Video to Notes', hi: 'YouTube वीडियो से नोट्स',
    title: 'YouTube Video to Notes or Article – Free, Print as PDF',
    desc: 'Turn a lecture or talk into headed notes you can edit, copy or print as a PDF. Good for students, teachers and writers. Free, no sign-up.',
    cfg: { source: 'youtube', tab: 'article' } satisfies TranscriptCfg,
    kw: ['youtube', 'notes', 'video to notes', 'video to article', 'video to blog', 'lecture notes', 'study', 'pdf', 'upsc', 'neet', 'class'],
    steps: [...YT_STEPS, 'Edit the headed draft on the page, then copy it, download it or print it as a PDF.'],
    faq: [
      ['What do the notes look like?', "A short list of main points, then the talk in headed parts with clean paragraphs. It is a draft in the speaker's own words, so read it once and trim it."],
      ['Can I make a quiz or flashcards?', 'Yes. Open More from this transcript and choose Questions for a fill-in-the-blank quiz. For flashcards, press Copy for flashcards there and paste it into the AI app you use.'],
      ['How do I save the notes as a PDF?', 'Press Print or save as PDF and choose Save as PDF as the printer. Only the notes are printed, not the rest of the page.'],
      RIGHTS, NO_BUTTON, WHERE,
    ],
  },
  {
    slug: 'youtube-video-to-mind-map', cat: 'video', kind: 'transcript',
    name: 'YouTube Video to Mind Map', hi: 'YouTube वीडियो से माइंड मैप',
    title: 'YouTube Video to Mind Map – Free, Save as PNG or SVG',
    desc: 'See a whole YouTube video as one picture. Each branch is a part of the video with its main points and times. Save it as PNG or SVG. Free, no sign-up.',
    cfg: { source: 'youtube', tab: 'map' } satisfies TranscriptCfg,
    kw: ['youtube', 'mind map', 'mindmap', 'video to mind map', 'concept map', 'diagram', 'revision', 'study', 'lecture', 'visual notes'],
    steps: [...YT_STEPS, 'Look through the mind map, press a box to play that part, then save it as PNG or SVG.'],
    faq: [
      ['How is the mind map made?', 'ZutPat cuts the talk into up to eight parts in order. Each branch is named by the words used most in that part, and holds two sentences the speaker said there.'],
      ['Can I change it?', 'You can open the SVG in a drawing app such as Inkscape or Illustrator and edit it. Copy gives you the same map as an indented list.'],
      ['Can I print it?', 'Yes. Save the PNG and print it like a photo.'],
      NO_BUTTON, PHONE, WHERE,
    ],
  },
  {
    slug: 'youtube-video-to-quiz', cat: 'video', kind: 'transcript',
    name: 'YouTube Video to Quiz', hi: 'YouTube वीडियो से क्विज़',
    title: 'YouTube Video to Quiz – Free Question Maker with Answers',
    desc: 'Make a fill-in-the-blank quiz from a YouTube lesson, with four options and the time of every answer. For students and teachers. Free, no sign-up.',
    cfg: { source: 'youtube', tab: 'quiz' } satisfies TranscriptCfg,
    kw: ['youtube', 'quiz', 'quiz maker', 'questions', 'mcq', 'question generator', 'test', 'teacher', 'fill in the blanks', 'revision', 'study'],
    steps: [...YT_STEPS, 'Pick the missing word in each sentence. Copy or download the questions with the answers at the end.'],
    faq: [
      ['How are the questions made?', 'ZutPat takes sentences from across the video and removes one main word from each. The other options are words from the same video. Check them once before you give them to a class.'],
      ['How many questions do I get?', 'Up to 10, spread over the whole video. A short video gives fewer.'],
      ['Can I get why and how questions?', 'Open Use your own AI app, press Copy for a quiz and paste it into the AI app you already use. It will write fuller questions from the transcript.'],
      NO_BUTTON, PHONE, WHERE,
    ],
  },
  {
    slug: 'youtube-transcript-translator', cat: 'video', kind: 'transcript',
    name: 'YouTube Transcript Translator', hi: 'YouTube ट्रांसक्रिप्ट का अनुवाद',
    title: 'Translate YouTube Transcript to Hindi, Marathi, English',
    desc: 'Translate the transcript of a YouTube video into Hindi, Marathi, English and 16 more languages, and save it as text or subtitles. Free, no sign-up.',
    cfg: { source: 'youtube', tab: 'translate' } satisfies TranscriptCfg,
    kw: ['youtube', 'translate', 'translator', 'transcript', 'hindi', 'marathi', 'english to hindi', 'subtitles', 'anuvad'],
    steps: [...YT_STEPS, 'Choose a language and press Translate. Download the result as TXT or SRT.'],
    faq: [
      ['Which browser do I need?', 'The Translate button uses the translator built into Chrome, so it needs a recent Chrome. In other browsers, press Copy for your AI app and paste it into the app you use.'],
      ['Which languages can I translate to?', 'Hindi, Marathi, English, Bengali, Tamil, Telugu, Gujarati, Kannada, Urdu, Spanish, Portuguese, French, German, Arabic, Russian, Indonesian, Japanese, Korean and Chinese. Your browser decides which pairs it can do.'],
      ['Can I make subtitles in another language?', 'Yes. After translating, download SRT. The times are kept, so it works as a subtitle file.'],
      ['Is the translation correct?', 'It is a machine translation. It is good for understanding, but check names, numbers and technical words before you share it.'],
      NO_BUTTON, WHERE,
    ],
  },
  {
    slug: 'youtube-transcript-to-srt', cat: 'video', kind: 'transcript',
    name: 'YouTube Transcript to SRT', hi: 'YouTube से SRT सबटाइटल',
    title: 'YouTube Transcript to SRT or VTT – Free Subtitle File',
    desc: 'Make a proper SRT or VTT subtitle file from a YouTube transcript, with start and end times filled in. Free, no sign-up.',
    cfg: { source: 'youtube', tab: 'transcript' } satisfies TranscriptCfg,
    kw: ['youtube', 'srt', 'vtt', 'subtitle', 'subtitles', 'captions', 'youtube to srt', 'subtitle download'],
    steps: [...YT_STEPS, 'Press SRT or VTT under the transcript to save the subtitle file.'],
    faq: [
      ['SRT or VTT, which one do I need?', 'Use SRT for video editors, VLC and most apps. Use VTT for videos on a website.'],
      ['Are the times exact?', 'YouTube shows the start of each line to the second. ZutPat ends each line when the next one starts, so a line can be up to a second early or late.'],
      ['Can I turn an SRT back into text?', 'Yes. SRT to Text on ZutPat removes the numbers and times.'],
      RIGHTS, NO_BUTTON, WHERE,
    ],
  },
  {
    slug: 'audio-to-text', cat: 'video', kind: 'transcript', popular: true,
    name: 'Audio to Text', hi: 'ऑडियो को टेक्स्ट में बदलें',
    title: 'Audio to Text Converter Free – Hindi, English, No Upload',
    desc: 'Turn a voice note, call, interview or lecture into text on your own device. MP3, M4A, WAV and WhatsApp audio. Free, and the recording is never uploaded.',
    cfg: { source: 'audio', tab: 'transcript' } satisfies TranscriptCfg,
    kw: ['audio to text', 'voice to text', 'transcribe', 'transcription', 'mp3 to text', 'whatsapp audio', 'voice note', 'recording', 'speech to text', 'hindi audio', 'interview', 'meeting'],
    steps: ['Choose the recording, or drop it in the box.', 'Pick the language spoken and the quality.', 'Press Make transcript. The first time, your browser downloads the speech reader.', 'Press any time to hear that part, then copy the text or save it as TXT, SRT or CSV.'],
    faq: [MODEL, ['Why is there a download the first time?', 'The speech reader itself comes to your browser: 41 MB for Fast, 77 MB for Better or 249 MB for Best. Your browser normally keeps it for next time. For English on mobile data, choose Fast.'], SPEED, LANGS, ['Can it write Hindi speech in English?', 'Yes. Tick Translate the speech into English before you start. The result is an English translation, not Hindi in English letters.']],
  },
  {
    slug: 'video-to-text', cat: 'video', kind: 'transcript', popular: true,
    name: 'Video to Text', hi: 'वीडियो को टेक्स्ट में बदलें',
    title: 'Video to Text Converter Free – MP4 to Transcript, SRT',
    desc: 'Get the words out of your own MP4, MOV or WebM video, and make subtitles for it. Runs on your device, so the video is never uploaded. Free.',
    cfg: { source: 'video', tab: 'transcript' } satisfies TranscriptCfg,
    kw: ['video to text', 'mp4 to text', 'transcribe video', 'subtitles', 'subtitle generator', 'reel', 'captions', 'srt', 'video transcript'],
    steps: ['Choose the video, or drop it in the box.', 'Pick the language spoken and the quality.', 'Press Make transcript and keep the tab open.', 'Copy the text, or download SRT to add subtitles in your video editor.'],
    faq: [MODEL, ['How big can the video be?', 'There is no fixed limit, but the whole file is opened in memory. On a phone keep it to a few minutes. For long videos use a computer, or save only the sound first and use Audio to Text.'], SPEED, LANGS, ['Can I use a YouTube link here?', 'This page needs a file. For a YouTube link, use YouTube Transcript Generator.']],
  },
  {
    slug: 'transcript-summarizer', cat: 'video', kind: 'transcript',
    name: 'Transcript Summarizer', hi: 'ट्रांसक्रिप्ट का सारांश',
    title: 'Transcript Summarizer Free – Meetings, Classes, Podcasts',
    desc: 'Paste a transcript from Zoom, Google Meet, Teams, a class or a podcast and get the key points. Free, and the text stays on your device.',
    cfg: { source: 'text', tab: 'summary' } satisfies TranscriptCfg,
    kw: ['summary', 'summarize', 'summarise', 'text summarizer', 'transcript', 'meeting', 'zoom', 'google meet', 'teams', 'podcast', 'minutes'],
    steps: ['Paste the transcript, or open a TXT, SRT or VTT file.', 'Read the key points, main topics and part by part summary.', 'Choose Short, Medium or Long.', 'Copy or download the summary.'],
    faq: [
      ['Is my transcript uploaded anywhere?', 'No. The summary is made inside your browser, so you can use it for private meetings.'],
      ['How does it choose the key points?', 'It scores every sentence by how much it says about the main topics, and takes some from each part of the text. The points are the exact words used, so nothing is made up.'],
      ['Does it work for an article or a report?', 'Yes. Any text works. Times are only shown if the text has them.'],
    ],
  },
  {
    slug: 'srt-to-text', cat: 'video', kind: 'transcript',
    name: 'SRT to Text', hi: 'SRT को टेक्स्ट में बदलें',
    title: 'SRT to Text Converter – SRT or VTT to TXT Online Free',
    desc: 'Remove the numbers and times from an SRT or VTT subtitle file and get clean text. Also converts SRT to VTT and VTT to SRT. Free, no upload.',
    cfg: { source: 'file', tab: 'transcript', times: false } satisfies TranscriptCfg,
    kw: ['srt', 'vtt', 'srt to text', 'srt to txt', 'subtitle to text', 'srt to vtt', 'vtt to srt', 'convert subtitles'],
    steps: ['Open the SRT or VTT file, or paste its text.', 'The numbers and times are removed. Tick Show times if you want them back.', 'Tick Paragraphs to join the short lines.', 'Copy the text, or download TXT, SRT, VTT or CSV.'],
    faq: [
      ['Is my subtitle file uploaded anywhere?', 'No. It is read and converted inside your browser.'],
      ['How do I convert SRT to VTT?', 'Open the SRT file here and press VTT. It works the other way too.'],
      ['Why were repeated lines removed?', 'Automatic captions often repeat each line in the next one. ZutPat keeps each line once so the text reads properly.'],
    ],
  },
];
