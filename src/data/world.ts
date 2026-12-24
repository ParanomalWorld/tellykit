// Pages for visitors outside India: the YouTube tools in Spanish, Portuguese and Indonesian.
// URL: /<lang>/<slug>/. The English and Hindi versions point here through hreflang.
import type { HiPage } from './hi';

export type WorldLang = 'es' | 'pt' | 'id';
export const WORLD_LANGS: Record<WorldLang, { name: string; how: string; faq: string; more: string; english: string; status: [string, string] }> = {
  es: { name: 'Español', how: 'Cómo se usa', faq: 'Preguntas', more: 'Más herramientas en español', english: 'Read this page in English', status: ['Listo', 'Tu texto se queda en este navegador. El video se ve desde YouTube.'] },
  pt: { name: 'Português', how: 'Como usar', faq: 'Perguntas', more: 'Mais ferramentas em português', english: 'Read this page in English', status: ['Pronto', 'Seu texto fica neste navegador. O vídeo é exibido pelo YouTube.'] },
  id: { name: 'Bahasa Indonesia', how: 'Cara memakai', faq: 'Pertanyaan', more: 'Alat lain dalam bahasa Indonesia', english: 'Read this page in English', status: ['Siap', 'Teks Anda tetap di browser ini. Video diputar dari YouTube.'] },
};

export const WORLD: Record<WorldLang, Record<string, HiPage>> = {
  es: {
    'youtube-transcript-generator': {
      title: 'Transcripción de YouTube gratis – Copiar o descargar texto',
      h1: 'Transcripción de videos de YouTube',
      desc: 'Convierte un video de YouTube en texto limpio. Abre el enlace, pega la transcripción y descárgala en TXT, SRT, VTT o Excel. Gratis y sin registro.',
      lede: 'Pega el enlace, copia la transcripción que muestra YouTube y ZutPat la convierte en texto limpio, apuntes y un resumen con tiempos.',
      steps: ['Pega el enlace de YouTube y pulsa Abrir video.', 'Pulsa Abrir YouTube. Debajo del video pulsa ...más y luego Mostrar transcripción.', 'Copia toda la transcripción y pégala aquí.', 'Copia el texto o descárgalo en TXT, SRT, VTT o CSV.'],
      faq: [
        ['¿Por qué tengo que copiar la transcripción?', 'YouTube no permite que otras webs la obtengan de forma automática. Copiarla lleva unos segundos y no necesitas ninguna cuenta aquí.'],
        ['¿Y si no aparece Mostrar transcripción?', 'Puede que el autor haya desactivado los subtítulos o que YouTube aún no los haya creado. Si tienes el archivo del video, usa Video to Text en ZutPat.'],
        ['¿Puedo quitar los tiempos?', 'Sí. Desmarca Mostrar tiempos. Marca Párrafos si quieres leerlo como un artículo.'],
        ['¿Se sube mi texto a algún servidor?', 'No. El texto se procesa en tu navegador. El video se ve desde YouTube.'],
        ['¿Es gratis?', 'Sí, del todo. Sin registro y sin límite.'],
      ],
    },
    'youtube-video-summarizer': {
      title: 'Resumir videos de YouTube gratis – Puntos clave con tiempos',
      h1: 'Resumir videos de YouTube',
      desc: 'Lee en un minuto los puntos clave de un video largo de YouTube. Cada punto lleva su tiempo para ir directo a esa parte. Gratis y sin registro.',
      lede: 'Pega el enlace y la transcripción, y lee los puntos clave, los temas principales y un resumen parte por parte.',
      steps: ['Pega el enlace de YouTube y pulsa Abrir video.', 'En YouTube pulsa ...más y luego Mostrar transcripción.', 'Copia toda la transcripción y pégala aquí.', 'Lee los puntos clave. Pulsa un tiempo para ver esa parte.'],
      faq: [
        ['¿Cómo se hace el resumen?', 'ZutPat elige las frases más importantes de cada parte del video. Son las palabras de quien habla, así que no se inventa nada.'],
        ['¿Puedo tener un resumen con otras palabras?', 'Sí. Copia la transcripción con la pregunta lista y pégala en la app de IA que ya usas.'],
        ['¿Sirve para clases largas?', 'Sí. Elige Largo para ver más puntos.'],
        ['¿Se sube mi texto a algún servidor?', 'No. El texto se procesa en tu navegador. El video se ve desde YouTube.'],
        ['¿Es gratis?', 'Sí, del todo. Sin registro y sin límite.'],
      ],
    },
  },
  pt: {
    'youtube-transcript-generator': {
      title: 'Transcrição de vídeo do YouTube grátis – Copiar ou baixar',
      h1: 'Transcrição de vídeos do YouTube',
      desc: 'Transforme um vídeo do YouTube em texto limpo. Abra o link, cole a transcrição e baixe em TXT, SRT, VTT ou Excel. Grátis e sem cadastro.',
      lede: 'Cole o link, copie a transcrição que o YouTube mostra e o ZutPat a transforma em texto limpo, anotações e um resumo com tempos.',
      steps: ['Cole o link do YouTube e toque em Abrir vídeo.', 'Toque em Abrir YouTube. Abaixo do vídeo, toque em ...mais e depois em Mostrar transcrição.', 'Copie toda a transcrição e cole aqui.', 'Copie o texto ou baixe em TXT, SRT, VTT ou CSV.'],
      faq: [
        ['Por que preciso copiar a transcrição?', 'O YouTube não permite que outros sites a busquem de forma automática. Copiar leva alguns segundos e você não precisa de conta aqui.'],
        ['E se Mostrar transcrição não aparecer?', 'O dono do vídeo pode ter desativado as legendas, ou o YouTube ainda não as criou. Se você tem o arquivo do vídeo, use Video to Text no ZutPat.'],
        ['Posso tirar os tempos?', 'Sim. Desmarque Mostrar tempos. Marque Parágrafos se quiser ler como um artigo.'],
        ['Meu texto é enviado para algum servidor?', 'Não. O texto é processado no seu navegador. O vídeo é exibido pelo YouTube.'],
        ['É grátis?', 'Sim, totalmente. Sem cadastro e sem limite.'],
      ],
    },
    'youtube-video-summarizer': {
      title: 'Resumir vídeo do YouTube grátis – Pontos principais',
      h1: 'Resumir vídeos do YouTube',
      desc: 'Leia em um minuto os pontos principais de um vídeo longo do YouTube. Cada ponto tem seu tempo para ir direto àquela parte. Grátis e sem cadastro.',
      lede: 'Cole o link e a transcrição e leia os pontos principais, os temas e um resumo parte por parte.',
      steps: ['Cole o link do YouTube e toque em Abrir vídeo.', 'No YouTube, toque em ...mais e depois em Mostrar transcrição.', 'Copie toda a transcrição e cole aqui.', 'Leia os pontos principais. Toque em um tempo para ver aquela parte.'],
      faq: [
        ['Como o resumo é feito?', 'O ZutPat escolhe as frases mais importantes de cada parte do vídeo. São as palavras de quem fala, então nada é inventado.'],
        ['Posso ter um resumo com outras palavras?', 'Sim. Copie a transcrição com a pergunta pronta e cole no app de IA que você já usa.'],
        ['Funciona para aulas longas?', 'Sim. Escolha Longo para ver mais pontos.'],
        ['Meu texto é enviado para algum servidor?', 'Não. O texto é processado no seu navegador. O vídeo é exibido pelo YouTube.'],
        ['É grátis?', 'Sim, totalmente. Sem cadastro e sem limite.'],
      ],
    },
  },
  id: {
    'youtube-transcript-generator': {
      title: 'Transkrip YouTube Gratis – Ubah Video Jadi Teks',
      h1: 'Transkrip video YouTube',
      desc: 'Ubah video YouTube menjadi teks rapi. Buka tautan, tempel transkripnya, lalu unduh TXT, SRT, VTT atau Excel. Gratis dan tanpa daftar.',
      lede: 'Tempel tautan, salin transkrip yang ditampilkan YouTube, dan ZutPat mengubahnya menjadi teks rapi, catatan, dan ringkasan dengan waktu.',
      steps: ['Tempel tautan YouTube lalu tekan Buka video.', 'Tekan Buka YouTube. Di bawah video tekan ...selengkapnya, lalu Tampilkan transkrip.', 'Salin seluruh transkrip dan tempel di sini.', 'Salin teksnya atau unduh sebagai TXT, SRT, VTT atau CSV.'],
      faq: [
        ['Mengapa saya harus menyalin transkripnya?', 'YouTube tidak mengizinkan situs lain mengambilnya secara otomatis. Menyalin hanya butuh beberapa detik dan Anda tidak perlu akun di sini.'],
        ['Bagaimana jika Tampilkan transkrip tidak ada?', 'Mungkin pemilik video mematikan teks, atau YouTube belum membuatnya. Jika Anda punya file videonya, pakai Video to Text di ZutPat.'],
        ['Bisakah waktunya dihilangkan?', 'Bisa. Hapus centang Tampilkan waktu. Centang Paragraf jika ingin membacanya seperti artikel.'],
        ['Apakah teks saya diunggah ke server?', 'Tidak. Teks diproses di browser Anda. Video diputar dari YouTube.'],
        ['Apakah gratis?', 'Ya, sepenuhnya. Tanpa daftar dan tanpa batas.'],
      ],
    },
    'youtube-video-summarizer': {
      title: 'Ringkas Video YouTube Gratis – Poin Penting & Waktu',
      h1: 'Ringkas video YouTube',
      desc: 'Baca poin penting video YouTube yang panjang dalam satu menit. Setiap poin punya waktu agar Anda bisa langsung ke bagian itu. Gratis, tanpa daftar.',
      lede: 'Tempel tautan dan transkripnya, lalu baca poin penting, topik utama, dan ringkasan bagian demi bagian.',
      steps: ['Tempel tautan YouTube lalu tekan Buka video.', 'Di YouTube tekan ...selengkapnya, lalu Tampilkan transkrip.', 'Salin seluruh transkrip dan tempel di sini.', 'Baca poin penting. Tekan waktu untuk menonton bagian itu.'],
      faq: [
        ['Bagaimana ringkasan dibuat?', 'ZutPat memilih kalimat terpenting dari setiap bagian video. Itu kata-kata pembicara sendiri, jadi tidak ada yang dikarang.'],
        ['Bisakah ringkasannya memakai kata-kata baru?', 'Bisa. Salin transkrip dengan pertanyaan siap pakai lalu tempel di aplikasi AI yang biasa Anda pakai.'],
        ['Apakah cocok untuk kuliah yang panjang?', 'Ya. Pilih Panjang untuk melihat lebih banyak poin.'],
        ['Apakah teks saya diunggah ke server?', 'Tidak. Teks diproses di browser Anda. Video diputar dari YouTube.'],
        ['Apakah gratis?', 'Ya, sepenuhnya. Tanpa daftar dan tanpa batas.'],
      ],
    },
  },
};
export const worldPaths = () => (Object.keys(WORLD) as WorldLang[]).flatMap((l) => Object.keys(WORLD[l]).map((slug) => ({ lang: l, slug })));
