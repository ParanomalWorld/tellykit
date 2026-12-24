// The photo and PDF tools in Spanish, Portuguese and Indonesian. Joined with the YouTube pages in world.ts.
// Each language keeps the words people type in it. "kb" makes the pages for one exact size.
import type { HiPage } from './hi';
import type { WorldLang } from './world';

type Faq = [string, string];
type Pages = Record<string, HiPage>;

// ---------- Spanish ----------
const esSafe: Faq = ['¿Se suben mis archivos a algún servidor?', 'No. Todo se hace dentro de tu navegador y tus archivos no salen de tu móvil u ordenador.'];
const esFree: Faq = ['¿Es gratis?', 'Sí. Sin registro y sin marca de agua.'];
const esPhoto = (n: number): HiPage => ({
  title: `Comprimir imagen a ${n} KB gratis – Reducir foto JPG`,
  h1: `Comprimir imagen a ${n} KB`,
  desc: `Reduce el peso de una foto a menos de ${n} KB con la mejor calidad posible. Funciona en el móvil, es gratis y tu foto no se sube a ningún servidor.`,
  lede: `Elige tu foto y descárgala con menos de ${n} KB, lista para el formulario o el correo que la pide.`,
  steps: ['Elige tu foto o hazla con la cámara.', `ZutPat busca la mejor calidad que pese menos de ${n} KB.`, 'Si el formulario pide otras medidas, cambia los píxeles o los KB.', 'Pulsa Descargar.'],
  faq: [
    [`¿Cómo reduzco una foto a ${n} KB?`, `Elige la foto en esta página y descarga el resultado. ZutPat prueba distintos niveles de calidad y se queda con el mejor que pesa menos de ${n} KB.`],
    ['¿Perderá calidad?', 'Un poco, porque el archivo es más ligero. Si la foto es muy grande, primero se reducen los píxeles para que siga viéndose nítida.'],
    esSafe, esFree,
  ],
});
const esPdf = (n: number): HiPage => ({
  title: `Comprimir PDF a ${n} KB gratis – Sin subir el archivo`,
  h1: `Comprimir PDF a ${n} KB`,
  desc: `Reduce un PDF escaneado a menos de ${n} KB para trámites, formularios y correo. Gratis, sin registro y sin subir tu archivo a ningún servidor.`,
  lede: `Elige tu PDF y ZutPat baja su peso hasta dejarlo en menos de ${n} KB, si es posible. Ves el resultado antes de descargar.`,
  steps: ['Elige tu PDF.', `Pulsa Comprimir. El límite ya está puesto en ${n} KB.`, 'Mira el tamaño final y pulsa Descargar.'],
  faq: [
    ['¿Se podrá leer el texto?', 'En la mayoría de los documentos escaneados, sí. Si se ve borroso, usa un límite un poco mayor o divide el PDF en partes.'],
    [`¿Y si no baja de ${n} KB?`, 'ZutPat te muestra el tamaño más pequeño que consiguió. Un PDF con muchas páginas pesa más, así que prueba a quitar las que no necesitas.'],
    ['¿Podré seleccionar el texto después?', 'No. Las páginas se guardan como imágenes para que pesen menos. Conserva también el PDF original.'],
    esSafe, esFree,
  ],
});
const es: Pages = {
  'image-compressor': {
    title: 'Comprimir imagen a los KB que necesites – Gratis',
    h1: 'Comprimir imagen',
    desc: 'Escribe cuántos KB puede pesar tu foto y descárgala con la mejor calidad posible. JPG, PNG, WebP y HEIC de iPhone. Gratis y sin subir nada.',
    lede: 'Escribe el máximo de KB que te piden y ZutPat ajusta la foto por ti.',
    steps: ['Elige tu foto.', 'Escribe el máximo de KB. Al principio está en 100.', 'Compara el resultado con el original.', 'Pulsa Descargar.'],
    faq: [['¿Qué formato me conviene?', 'JPG sirve en casi todos los formularios. WebP pesa menos, pero algunas webs no lo aceptan.'], ['¿Funciona con fotos de iPhone?', 'Sí. Abre fotos HEIC y las guarda en JPG, PNG o WebP.'], esSafe, esFree],
  },
  'image-resizer': {
    title: 'Cambiar tamaño de imagen en píxeles – Gratis',
    h1: 'Cambiar el tamaño de una imagen',
    desc: 'Cambia el ancho y el alto de una foto en píxeles, recórtala o añade un borde blanco. Gratis, en el móvil o el ordenador, sin subir tu foto.',
    lede: 'Escribe el ancho y el alto en píxeles y mueve la foto hasta que quede como quieres.',
    steps: ['Elige tu foto.', 'Escribe el ancho y el alto en píxeles.', 'Elige si quieres recortarla o verla entera con borde blanco.', 'Pulsa Descargar.'],
    faq: [['¿Cómo mantengo la proporción?', 'Escribe solo el ancho y borra el alto, o al revés. ZutPat calcula el otro valor.'], ['¿Puedo hacer la foto más grande?', 'Sí, pero ampliar una foto pequeña la deja menos nítida.'], esSafe, esFree],
  },
  'image-converter': {
    title: 'Convertir HEIC, PNG o WebP a JPG gratis online',
    h1: 'Convertir imágenes a JPG, PNG o WebP',
    desc: 'Convierte fotos HEIC de iPhone, PNG o WebP a JPG, y también JPG a PNG o WebP. Gratis, sin registro y sin subir tus fotos.',
    lede: 'Elige la foto, elige el formato que necesitas y descárgala.',
    steps: ['Elige tu foto.', 'Se convierte a JPG, o a PNG si ya era JPG. Puedes cambiarlo en Formato.', 'Pulsa Descargar.'],
    faq: [['¿Cómo paso una foto HEIC a JPG?', 'Elige la foto HEIC y descárgala. ZutPat la convierte a JPG por ti.'], ['¿Qué pasa con el fondo transparente?', 'PNG y WebP lo conservan. JPG no admite transparencia, así que el fondo queda blanco.'], esSafe, esFree],
  },
  'pdf-compressor': {
    title: 'Comprimir PDF gratis – Elige el tamaño en KB',
    h1: 'Comprimir PDF',
    desc: 'Reduce el peso de un PDF hasta los KB que te piden. Ideal para documentos escaneados y trámites. Gratis y sin subir tu archivo.',
    lede: 'Escribe cuántos KB puede pesar tu PDF y ZutPat lo reduce hasta llegar, si es posible.',
    steps: ['Elige tu PDF.', 'Escribe el tamaño máximo en KB. 1 MB son 1024 KB.', 'Pulsa Comprimir y mira el resultado.', 'Pulsa Descargar.'],
    faq: [['¿Podré seleccionar el texto después?', 'No. Las páginas se guardan como imágenes para que pesen menos. Conserva también el PDF original.'], ['¿Para qué documentos sirve mejor?', 'Para escaneos, certificados y fotos en PDF. Un PDF que solo tiene texto suele pesar poco ya.'], esSafe, esFree],
  },
  'merge-pdf': {
    title: 'Unir PDF gratis – Juntar varios PDF en uno',
    h1: 'Unir PDF',
    desc: 'Junta varios PDF en un solo archivo y en el orden que quieras. Gratis, sin registro, sin marca de agua y sin subir tus documentos.',
    lede: 'Elige tus PDF, ponlos en orden y descárgalos como un solo archivo.',
    steps: ['Elige dos o más PDF.', 'Usa las flechas para ordenarlos.', 'Pulsa Unir PDF. El archivo se descarga solo.'],
    faq: [['¿Cambia la calidad?', 'No. Las páginas se copian tal como están.'], ['¿Puedo unir un PDF con contraseña?', 'No directamente. Primero guarda una copia sin contraseña.'], esSafe, esFree],
  },
  'split-pdf': {
    title: 'Dividir PDF gratis – Extraer páginas de un PDF',
    h1: 'Dividir PDF y extraer páginas',
    desc: 'Saca las páginas que necesitas de un PDF o separa cada página en un archivo. Gratis, sin registro y sin subir tu documento.',
    lede: 'Escribe las páginas que quieres, por ejemplo 1-3, 5, y guárdalas en un PDF nuevo.',
    steps: ['Elige tu PDF.', 'Escribe las páginas que quieres guardar, como 1-3, 5.', 'Pulsa Guardar en un PDF, o Separar cada página para descargar un ZIP.'],
    faq: [['¿Cómo quito una página?', 'Escribe todas las demás. Para quitar la 3 de un PDF de 6 páginas, escribe 1-2, 4-6.'], ['¿Se modifica mi PDF original?', 'No. Se crea un archivo nuevo.'], esSafe, esFree],
  },
  'jpg-to-pdf': {
    title: 'Convertir JPG a PDF gratis – Varias fotos en un PDF',
    h1: 'Convertir fotos JPG a PDF',
    desc: 'Convierte una o varias fotos en un solo PDF, en tamaño A4 o igual que la foto. También PNG, WebP y HEIC. Gratis y sin subir nada.',
    lede: 'Haz fotos de tus documentos, ordénalas y descárgalas como un solo PDF.',
    steps: ['Elige una o varias fotos.', 'Usa las flechas para ordenarlas.', 'Elige el tamaño de página, el margen y la calidad.', 'Pulsa Crear PDF. El archivo se descarga solo.'],
    faq: [['¿Puedo juntar muchas fotos?', 'Sí. Cada foto ocupa una página del PDF.'], ['El PDF pesa demasiado. ¿Qué hago?', 'Elige Archivo más ligero en Calidad, o sigue con Comprimir a KB.'], esSafe, esFree],
  },
  'pdf-to-jpg': {
    title: 'Convertir PDF a JPG gratis – Cada página en imagen',
    h1: 'Convertir PDF a JPG',
    desc: 'Convierte cada página de un PDF en una imagen JPG nítida y descárgalas una por una o en un ZIP. Gratis y sin subir tu archivo.',
    lede: 'Elige un PDF y descarga sus páginas como imágenes.',
    steps: ['Elige tu PDF.', 'Elige la calidad: normal, alta o para imprimir.', 'Descarga la página que quieras, o todas en un ZIP.'],
    faq: [['¿Qué calidad elijo?', 'Alta (150 ppp) sirve para leer y enviar. Elige 300 ppp si vas a imprimir.'], ['¿Puedo convertir solo una página?', 'Sí. Descarga únicamente la página que necesitas.'], esSafe, esFree],
  },
  'rotate-pdf': {
    title: 'Girar PDF gratis y guardar – Rotar páginas',
    h1: 'Girar páginas de un PDF',
    desc: 'Endereza páginas de lado o al revés y guarda el PDF girado. Todas las páginas o solo algunas. Gratis y sin subir tu archivo.',
    lede: 'Gira todo el PDF o solo las páginas que están torcidas, y guárdalo así.',
    steps: ['Elige tu PDF.', 'Elige hacia dónde girar.', 'Escribe las páginas, o déjalo vacío para girarlas todas.', 'Pulsa Girar y descargar.'],
    faq: [['¿El giro queda guardado?', 'Sí. El PDF descargado se abre ya girado.'], ['¿Baja la calidad?', 'No. Las páginas no se modifican, solo se giran.'], esSafe, esFree],
  },
  'resize-image-to-100kb': esPhoto(100),
  'resize-image-to-200kb': esPhoto(200),
  'compress-pdf-to-100kb': esPdf(100),
  'compress-pdf-to-200kb': esPdf(200),
};

// ---------- Portuguese (Brazil) ----------
const ptSafe: Faq = ['Meus arquivos são enviados para algum servidor?', 'Não. Tudo acontece dentro do seu navegador e os arquivos não saem do seu celular ou computador.'];
const ptFree: Faq = ['É grátis?', 'Sim. Sem cadastro e sem marca d’água.'];
const ptPhoto = (n: number): HiPage => ({
  title: `Comprimir imagem para ${n} KB grátis – Diminuir foto JPG`,
  h1: `Comprimir imagem para ${n} KB`,
  desc: `Diminua uma foto para menos de ${n} KB com a melhor qualidade possível. Funciona no celular, é grátis e sua foto não é enviada a nenhum servidor.`,
  lede: `Escolha sua foto e baixe com menos de ${n} KB, pronta para o formulário ou e-mail que pede esse tamanho.`,
  steps: ['Escolha sua foto ou tire uma com a câmera.', `O ZutPat procura a melhor qualidade abaixo de ${n} KB.`, 'Se o formulário pedir outras medidas, mude os pixels ou os KB.', 'Toque em Baixar.'],
  faq: [
    [`Como diminuir uma foto para ${n} KB?`, `Escolha a foto nesta página e baixe o resultado. O ZutPat testa vários níveis de qualidade e fica com o melhor abaixo de ${n} KB.`],
    ['A foto perde qualidade?', 'Um pouco, porque o arquivo fica mais leve. Se a foto for muito grande, os pixels são reduzidos primeiro para ela continuar nítida.'],
    ptSafe, ptFree,
  ],
});
const ptPdf = (n: number): HiPage => ({
  title: `Comprimir PDF para ${n} KB grátis – Sem enviar o arquivo`,
  h1: `Comprimir PDF para ${n} KB`,
  desc: `Diminua um PDF digitalizado para menos de ${n} KB para inscrições, formulários e e-mail. Grátis, sem cadastro e sem enviar seu arquivo.`,
  lede: `Escolha seu PDF e o ZutPat diminui o tamanho até ficar abaixo de ${n} KB, se for possível. Você vê o resultado antes de baixar.`,
  steps: ['Escolha seu PDF.', `Toque em Comprimir. O limite já está em ${n} KB.`, 'Veja o tamanho final e toque em Baixar.'],
  faq: [
    ['Dá para ler o texto depois?', 'Na maioria dos documentos digitalizados, sim. Se ficar borrado, use um limite um pouco maior ou divida o PDF em partes.'],
    [`E se não ficar abaixo de ${n} KB?`, 'O ZutPat mostra o menor tamanho que conseguiu. PDFs com muitas páginas pesam mais, então tente tirar as que você não precisa.'],
    ['Vou poder selecionar o texto?', 'Não. As páginas são salvas como imagens para ficarem mais leves. Guarde também o PDF original.'],
    ptSafe, ptFree,
  ],
});
const pt: Pages = {
  'image-compressor': {
    title: 'Comprimir imagem para o tamanho em KB – Grátis',
    h1: 'Comprimir imagem',
    desc: 'Digite quantos KB sua foto pode ter e baixe com a melhor qualidade possível. JPG, PNG, WebP e HEIC do iPhone. Grátis e sem enviar nada.',
    lede: 'Digite o máximo de KB que pedem e o ZutPat ajusta a foto para você.',
    steps: ['Escolha sua foto.', 'Digite o máximo de KB. No início está em 100.', 'Compare o resultado com o original.', 'Toque em Baixar.'],
    faq: [['Qual formato devo usar?', 'JPG funciona em quase todos os formulários. WebP fica mais leve, mas alguns sites não aceitam.'], ['Funciona com fotos do iPhone?', 'Sim. Abre fotos HEIC e salva em JPG, PNG ou WebP.'], ptSafe, ptFree],
  },
  'image-resizer': {
    title: 'Redimensionar imagem em pixels – Grátis online',
    h1: 'Redimensionar imagem',
    desc: 'Mude a largura e a altura de uma foto em pixels, corte ou coloque borda branca. Grátis, no celular ou computador, sem enviar sua foto.',
    lede: 'Digite a largura e a altura em pixels e mova a foto até ficar como você quer.',
    steps: ['Escolha sua foto.', 'Digite a largura e a altura em pixels.', 'Escolha se quer cortar ou mostrar a foto inteira com borda branca.', 'Toque em Baixar.'],
    faq: [['Como manter a proporção?', 'Digite só a largura e apague a altura, ou o contrário. O ZutPat calcula o outro valor.'], ['Posso aumentar a foto?', 'Sim, mas aumentar uma foto pequena deixa a imagem menos nítida.'], ptSafe, ptFree],
  },
  'image-converter': {
    title: 'Converter HEIC, PNG ou WebP para JPG grátis',
    h1: 'Converter imagem para JPG, PNG ou WebP',
    desc: 'Converta fotos HEIC do iPhone, PNG ou WebP para JPG, e também JPG para PNG ou WebP. Grátis, sem cadastro e sem enviar suas fotos.',
    lede: 'Escolha a foto, escolha o formato que precisa e baixe.',
    steps: ['Escolha sua foto.', 'Ela vira JPG, ou PNG se já era JPG. Você pode mudar em Formato.', 'Toque em Baixar.'],
    faq: [['Como converter HEIC para JPG?', 'Escolha a foto HEIC e baixe. O ZutPat converte para JPG por você.'], ['E o fundo transparente?', 'PNG e WebP mantêm. JPG não tem transparência, então o fundo fica branco.'], ptSafe, ptFree],
  },
  'pdf-compressor': {
    title: 'Comprimir PDF grátis – Escolha o tamanho em KB',
    h1: 'Comprimir PDF',
    desc: 'Diminua o tamanho de um PDF até os KB que pedem. Ideal para documentos digitalizados e inscrições. Grátis e sem enviar seu arquivo.',
    lede: 'Digite quantos KB seu PDF pode ter e o ZutPat diminui até chegar lá, se for possível.',
    steps: ['Escolha seu PDF.', 'Digite o tamanho máximo em KB. 1 MB são 1024 KB.', 'Toque em Comprimir e veja o resultado.', 'Toque em Baixar.'],
    faq: [['Vou poder selecionar o texto depois?', 'Não. As páginas são salvas como imagens para ficarem mais leves. Guarde também o PDF original.'], ['Para quais documentos funciona melhor?', 'Para digitalizações, certificados e fotos em PDF. Um PDF só com texto normalmente já é leve.'], ptSafe, ptFree],
  },
  'merge-pdf': {
    title: 'Juntar PDF grátis – Unir vários PDFs em um só',
    h1: 'Juntar PDF',
    desc: 'Junte vários PDFs em um só arquivo, na ordem que quiser. Grátis, sem cadastro, sem marca d’água e sem enviar seus documentos.',
    lede: 'Escolha seus PDFs, coloque em ordem e baixe tudo em um só arquivo.',
    steps: ['Escolha dois ou mais PDFs.', 'Use as setas para colocar em ordem.', 'Toque em Juntar PDFs. O arquivo é baixado sozinho.'],
    faq: [['A qualidade muda?', 'Não. As páginas são copiadas como estão.'], ['Posso juntar um PDF com senha?', 'Não diretamente. Primeiro salve uma cópia sem senha.'], ptSafe, ptFree],
  },
  'split-pdf': {
    title: 'Dividir PDF grátis – Extrair páginas de um PDF',
    h1: 'Dividir PDF e extrair páginas',
    desc: 'Tire as páginas que você precisa de um PDF ou separe cada página em um arquivo. Grátis, sem cadastro e sem enviar seu documento.',
    lede: 'Digite as páginas que você quer, por exemplo 1-3, 5, e salve em um novo PDF.',
    steps: ['Escolha seu PDF.', 'Digite as páginas que quer guardar, como 1-3, 5.', 'Toque em Salvar em um PDF, ou em Separar cada página para baixar um ZIP.'],
    faq: [['Como tirar uma página?', 'Digite todas as outras. Para tirar a 3 de um PDF de 6 páginas, digite 1-2, 4-6.'], ['Meu PDF original muda?', 'Não. Um novo arquivo é criado.'], ptSafe, ptFree],
  },
  'jpg-to-pdf': {
    title: 'Converter JPG em PDF grátis – Várias fotos em um PDF',
    h1: 'Converter fotos JPG em PDF',
    desc: 'Transforme uma ou várias fotos em um só PDF, em A4 ou no tamanho da foto. Também PNG, WebP e HEIC. Grátis e sem enviar nada.',
    lede: 'Fotografe seus documentos, coloque em ordem e baixe tudo em um só PDF.',
    steps: ['Escolha uma ou várias fotos.', 'Use as setas para colocar em ordem.', 'Escolha o tamanho da página, a margem e a qualidade.', 'Toque em Criar PDF. O arquivo é baixado sozinho.'],
    faq: [['Posso juntar muitas fotos?', 'Sim. Cada foto ocupa uma página do PDF.'], ['O PDF ficou pesado. O que faço?', 'Escolha Arquivo menor em Qualidade, ou continue com Comprimir em KB.'], ptSafe, ptFree],
  },
  'pdf-to-jpg': {
    title: 'Converter PDF em JPG grátis – Cada página em imagem',
    h1: 'Converter PDF em JPG',
    desc: 'Transforme cada página de um PDF em uma imagem JPG nítida e baixe uma por uma ou em um ZIP. Grátis e sem enviar seu arquivo.',
    lede: 'Escolha um PDF e baixe as páginas como imagens.',
    steps: ['Escolha seu PDF.', 'Escolha a qualidade: normal, alta ou para impressão.', 'Baixe a página que quiser, ou todas em um ZIP.'],
    faq: [['Qual qualidade escolher?', 'Alta (150 dpi) serve para ler e enviar. Use 300 dpi se for imprimir.'], ['Posso converter só uma página?', 'Sim. Baixe apenas a página que você precisa.'], ptSafe, ptFree],
  },
  'rotate-pdf': {
    title: 'Girar PDF grátis e salvar – Virar páginas',
    h1: 'Girar páginas de um PDF',
    desc: 'Endireite páginas de lado ou de cabeça para baixo e salve o PDF girado. Todas as páginas ou só algumas. Grátis e sem enviar seu arquivo.',
    lede: 'Gire o PDF inteiro ou só as páginas tortas, e salve assim.',
    steps: ['Escolha seu PDF.', 'Escolha para que lado girar.', 'Digite as páginas, ou deixe vazio para girar todas.', 'Toque em Girar e baixar.'],
    faq: [['O giro fica salvo?', 'Sim. O PDF baixado já abre girado.'], ['A qualidade cai?', 'Não. As páginas não são alteradas, só giradas.'], ptSafe, ptFree],
  },
  'resize-image-to-100kb': ptPhoto(100),
  'resize-image-to-200kb': ptPhoto(200),
  'compress-pdf-to-100kb': ptPdf(100),
  'compress-pdf-to-200kb': ptPdf(200),
};

// ---------- Indonesian ----------
const idSafe: Faq = ['Apakah file saya diunggah ke server?', 'Tidak. Semuanya diproses di browser Anda, dan file tidak keluar dari HP atau komputer Anda.'];
const idFree: Faq = ['Apakah gratis?', 'Ya. Tanpa daftar dan tanpa watermark.'];
const idPhoto = (n: number): HiPage => ({
  title: `Kompres Foto ${n} KB Online Gratis – Perkecil Ukuran JPG`,
  h1: `Kompres foto menjadi ${n} KB`,
  desc: `Perkecil ukuran foto hingga di bawah ${n} KB dengan kualitas terbaik. Bisa di HP, gratis, dan foto tidak diunggah ke server mana pun.`,
  lede: `Pilih foto Anda lalu unduh hasilnya di bawah ${n} KB, siap untuk formulir pendaftaran atau email.`,
  steps: ['Pilih foto dari galeri atau ambil dengan kamera.', `ZutPat mencari kualitas terbaik yang ukurannya di bawah ${n} KB.`, 'Jika formulir meminta ukuran lain, ubah piksel atau KB-nya.', 'Tekan Unduh.'],
  faq: [
    [`Bagaimana cara kompres foto menjadi ${n} KB?`, `Pilih foto di halaman ini lalu unduh hasilnya. ZutPat mencoba beberapa tingkat kualitas dan memilih yang terbaik di bawah ${n} KB.`],
    ['Apakah kualitas foto turun?', 'Sedikit, karena filenya lebih kecil. Untuk foto yang sangat besar, pikselnya dikurangi lebih dulu agar tetap terlihat tajam.'],
    idSafe, idFree,
  ],
});
const idPdf = (n: number): HiPage => ({
  title: `Kompres PDF ${n} KB Online Gratis – Tanpa Unggah`,
  h1: `Kompres PDF menjadi ${n} KB`,
  desc: `Perkecil PDF hasil scan hingga di bawah ${n} KB untuk pendaftaran, formulir, dan email. Gratis, tanpa daftar, file tidak diunggah.`,
  lede: `Pilih PDF Anda dan ZutPat memperkecilnya hingga di bawah ${n} KB jika memungkinkan. Ukurannya terlihat sebelum Anda mengunduh.`,
  steps: ['Pilih file PDF Anda.', `Tekan Kompres. Batasnya sudah diatur ke ${n} KB.`, 'Lihat ukuran akhirnya lalu tekan Unduh.'],
  faq: [
    ['Apakah tulisannya tetap terbaca?', 'Untuk sebagian besar hasil scan, ya. Jika buram, pakai batas yang sedikit lebih besar atau pisahkan PDF menjadi beberapa bagian.'],
    [`Bagaimana jika tidak bisa di bawah ${n} KB?`, 'ZutPat menampilkan ukuran terkecil yang bisa dicapai. PDF dengan banyak halaman lebih besar, jadi coba kurangi halaman yang tidak perlu.'],
    ['Apakah teksnya masih bisa dipilih?', 'Tidak. Halaman disimpan sebagai gambar agar lebih kecil. Simpan juga PDF aslinya.'],
    idSafe, idFree,
  ],
});
const id: Pages = {
  'image-compressor': {
    title: 'Kompres Foto Online Gratis – Atur Ukuran KB',
    h1: 'Kompres foto',
    desc: 'Tulis batas KB untuk foto Anda dan unduh hasil dengan kualitas terbaik. JPG, PNG, WebP, dan HEIC iPhone. Gratis, tanpa unggah.',
    lede: 'Tulis batas KB yang diminta, ZutPat menyesuaikan fotonya untuk Anda.',
    steps: ['Pilih foto Anda.', 'Tulis KB maksimal. Awalnya diatur ke 100.', 'Bandingkan hasilnya dengan foto asli.', 'Tekan Unduh.'],
    faq: [['Format apa yang sebaiknya dipakai?', 'JPG diterima di hampir semua formulir. WebP lebih kecil, tetapi beberapa situs tidak menerimanya.'], ['Apakah bisa untuk foto iPhone?', 'Bisa. Foto HEIC bisa dibuka dan disimpan sebagai JPG, PNG, atau WebP.'], idSafe, idFree],
  },
  'image-resizer': {
    title: 'Ubah Ukuran Foto Online – Resize Piksel Gratis',
    h1: 'Ubah ukuran foto',
    desc: 'Ubah lebar dan tinggi foto dalam piksel, potong, atau beri tepi putih. Gratis, bisa di HP atau komputer, foto tidak diunggah.',
    lede: 'Tulis lebar dan tinggi dalam piksel, lalu geser foto sampai pas.',
    steps: ['Pilih foto Anda.', 'Tulis lebar dan tinggi dalam piksel.', 'Pilih apakah foto dipotong atau ditampilkan utuh dengan tepi putih.', 'Tekan Unduh.'],
    faq: [['Bagaimana agar foto tidak gepeng?', 'Foto tidak akan ditarik. Jika hanya mengisi lebar dan mengosongkan tinggi, ZutPat menghitung tingginya sesuai perbandingan asli.'], ['Bisakah foto diperbesar?', 'Bisa, tetapi foto kecil yang diperbesar akan kurang tajam.'], idSafe, idFree],
  },
  'image-converter': {
    title: 'Ubah HEIC, PNG, WebP ke JPG Online Gratis',
    h1: 'Ubah format foto ke JPG, PNG, atau WebP',
    desc: 'Ubah foto HEIC iPhone, PNG, atau WebP ke JPG, juga JPG ke PNG atau WebP. Gratis, tanpa daftar, foto tidak diunggah.',
    lede: 'Pilih foto, pilih format yang Anda perlukan, lalu unduh.',
    steps: ['Pilih foto Anda.', 'Foto menjadi JPG, atau PNG jika aslinya sudah JPG. Anda bisa mengubahnya di Format.', 'Tekan Unduh.'],
    faq: [['Bagaimana mengubah HEIC ke JPG?', 'Pilih foto HEIC lalu unduh. ZutPat mengubahnya menjadi JPG untuk Anda.'], ['Bagaimana dengan latar transparan?', 'PNG dan WebP mempertahankannya. JPG tidak mendukung transparansi, jadi latarnya menjadi putih.'], idSafe, idFree],
  },
  'pdf-compressor': {
    title: 'Kompres PDF Online Gratis – Atur Ukuran KB',
    h1: 'Kompres PDF',
    desc: 'Perkecil ukuran PDF sampai KB yang diminta. Cocok untuk hasil scan dan berkas pendaftaran. Gratis, file tidak diunggah.',
    lede: 'Tulis batas KB untuk PDF Anda dan ZutPat memperkecilnya jika memungkinkan.',
    steps: ['Pilih file PDF Anda.', 'Tulis ukuran maksimal dalam KB. 1 MB sama dengan 1024 KB.', 'Tekan Kompres dan lihat hasilnya.', 'Tekan Unduh.'],
    faq: [['Apakah teksnya masih bisa dipilih?', 'Tidak. Halaman disimpan sebagai gambar agar lebih kecil. Simpan juga PDF aslinya.'], ['Paling cocok untuk dokumen apa?', 'Hasil scan, ijazah, sertifikat, dan foto dalam PDF. PDF yang hanya berisi teks biasanya sudah kecil.'], idSafe, idFree],
  },
  'merge-pdf': {
    title: 'Gabung PDF Online Gratis – Satukan Beberapa PDF',
    h1: 'Gabungkan PDF',
    desc: 'Satukan beberapa PDF menjadi satu file dengan urutan yang Anda mau. Gratis, tanpa daftar, tanpa watermark, dokumen tidak diunggah.',
    lede: 'Pilih file PDF, atur urutannya, lalu unduh sebagai satu file.',
    steps: ['Pilih dua PDF atau lebih.', 'Pakai tanda panah untuk mengatur urutan.', 'Tekan Gabungkan PDF. File langsung terunduh.'],
    faq: [['Apakah kualitasnya berubah?', 'Tidak. Halaman disalin apa adanya.'], ['Bisakah menggabungkan PDF yang dikunci?', 'Tidak langsung. Simpan dulu salinannya tanpa kata sandi.'], idSafe, idFree],
  },
  'split-pdf': {
    title: 'Pisah PDF Online Gratis – Ambil Halaman PDF',
    h1: 'Pisahkan PDF dan ambil halaman',
    desc: 'Ambil halaman yang Anda perlukan dari PDF atau pisahkan setiap halaman. Gratis, tanpa daftar, dokumen tidak diunggah.',
    lede: 'Tulis halaman yang Anda mau, misalnya 1-3, 5, lalu simpan sebagai PDF baru.',
    steps: ['Pilih file PDF Anda.', 'Tulis halaman yang ingin disimpan, seperti 1-3, 5.', 'Tekan Simpan jadi satu PDF, atau Pisahkan tiap halaman untuk mengunduh ZIP.'],
    faq: [['Bagaimana menghapus satu halaman?', 'Tulis semua halaman lainnya. Untuk menghapus halaman 3 dari 6 halaman, tulis 1-2, 4-6.'], ['Apakah PDF asli saya berubah?', 'Tidak. Hasilnya adalah file baru.'], idSafe, idFree],
  },
  'jpg-to-pdf': {
    title: 'Ubah JPG ke PDF Gratis – Banyak Foto Jadi Satu PDF',
    h1: 'Ubah foto JPG ke PDF',
    desc: 'Jadikan satu atau banyak foto sebuah PDF, ukuran A4 atau sama dengan foto. Bisa juga PNG, WebP, dan HEIC. Gratis, tanpa unggah.',
    lede: 'Foto dokumen Anda, atur urutannya, lalu unduh sebagai satu PDF.',
    steps: ['Pilih satu atau banyak foto.', 'Pakai tanda panah untuk mengatur urutan.', 'Pilih ukuran halaman, margin, dan kualitas.', 'Tekan Buat PDF. File langsung terunduh.'],
    faq: [['Bisakah menggabungkan banyak foto?', 'Bisa. Setiap foto menjadi satu halaman PDF.'], ['PDF-nya terlalu besar. Bagaimana?', 'Pilih File lebih kecil di Kualitas, atau lanjutkan dengan Kompres ke KB.'], idSafe, idFree],
  },
  'pdf-to-jpg': {
    title: 'Ubah PDF ke JPG Gratis – Setiap Halaman Jadi Gambar',
    h1: 'Ubah PDF ke JPG',
    desc: 'Ubah setiap halaman PDF menjadi gambar JPG yang tajam, unduh satu per satu atau dalam ZIP. Gratis, file tidak diunggah.',
    lede: 'Pilih PDF lalu unduh halamannya sebagai gambar.',
    steps: ['Pilih file PDF Anda.', 'Pilih kualitas: normal, tinggi, atau cetak.', 'Unduh halaman yang Anda mau, atau semuanya dalam ZIP.'],
    faq: [['Kualitas mana yang dipilih?', 'Tinggi (150 dpi) cukup untuk dibaca dan dikirim. Pilih 300 dpi untuk dicetak.'], ['Bisakah hanya satu halaman?', 'Bisa. Unduh halaman yang Anda perlukan saja.'], idSafe, idFree],
  },
  'rotate-pdf': {
    title: 'Putar PDF Online Gratis dan Simpan – Rotate PDF',
    h1: 'Putar halaman PDF',
    desc: 'Perbaiki halaman PDF yang miring atau terbalik lalu simpan. Semua halaman atau sebagian saja. Gratis, file tidak diunggah.',
    lede: 'Putar seluruh PDF atau hanya halaman yang terbalik, lalu simpan.',
    steps: ['Pilih file PDF Anda.', 'Pilih arah putaran.', 'Tulis halamannya, atau kosongkan untuk memutar semua.', 'Tekan Putar & unduh.'],
    faq: [['Apakah putarannya tersimpan?', 'Ya. PDF yang diunduh langsung terbuka dalam posisi baru.'], ['Apakah kualitasnya turun?', 'Tidak. Halaman hanya diputar, isinya tidak diubah.'], idSafe, idFree],
  },
  'resize-image-to-100kb': idPhoto(100),
  'resize-image-to-200kb': idPhoto(200),
  'compress-pdf-to-100kb': idPdf(100),
  'compress-pdf-to-200kb': idPdf(200),
};

export const WORLD_TOOLS: Record<WorldLang, Pages> = { es, pt, id };
