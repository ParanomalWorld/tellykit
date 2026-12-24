// Words of the shared page frame (header, menu, help) in every language a page can be in.
export type Lang = 'en' | 'hi' | 'mr' | 'es' | 'pt' | 'id';
export type Ui = {
  skip: string; search: string; menu: string; close: string;
  all: string; byType: string; examHelp: string; account: string; theme: string; about: string; privacy: string; support: string;
  how: string; more: string; save: string; saved: string;
  /** The privacy promise under each tool: for tools that open a file, tools you type into, and tools that play a YouTube video. */
  file: string; typed: string; youtube: string; free: string;
};
export const UI: Record<Lang, Ui> = {
  en: {
    skip: 'Skip to content', search: 'Find a tool', menu: 'Menu', close: 'Close',
    all: 'All tools', byType: 'Tools by type', examHelp: 'Help with Indian exam forms', account: 'Account', theme: 'Light or dark', about: 'About', privacy: 'Privacy', support: 'Support ZutPat',
    how: 'How to use this tool', more: 'Related tools', save: 'Save this tool', saved: 'Saved',
    file: 'Your file stays on this device. Nothing is uploaded.', typed: 'What you enter stays on this device.', youtube: 'Your text stays in this browser. The video plays from YouTube.', free: 'Free, no sign-up',
  },
  hi: {
    skip: 'सीधे टूल पर जाएं', search: 'टूल खोजें', menu: 'मेन्यू', close: 'बंद करें',
    all: 'सभी टूल', byType: 'काम के हिसाब से टूल', examHelp: 'परीक्षा फॉर्म की मदद', account: 'अकाउंट', theme: 'लाइट या डार्क', about: 'ZutPat के बारे में', privacy: 'प्राइवेसी', support: 'ZutPat को सहयोग दें',
    how: 'कैसे इस्तेमाल करें', more: 'और टूल हिंदी में', save: 'टूल सेव करें', saved: 'सेव है',
    file: 'आपकी फ़ाइल इसी डिवाइस पर रहती है। कुछ भी अपलोड नहीं होता।', typed: 'आप जो भरते हैं, वह इसी डिवाइस पर रहता है।', youtube: 'आपका टेक्स्ट इसी ब्राउज़र में रहता है। वीडियो YouTube से चलता है।', free: 'मुफ़्त, बिना साइन-अप',
  },
  mr: {
    skip: 'थेट टूलवर जा', search: 'टूल शोधा', menu: 'मेनू', close: 'बंद करा',
    all: 'सर्व टूल्स', byType: 'कामानुसार टूल्स', examHelp: 'परीक्षा फॉर्मसाठी मदत', account: 'अकाउंट', theme: 'लाइट किंवा डार्क', about: 'ZutPat विषयी', privacy: 'प्रायव्हसी', support: 'ZutPat ला मदत करा',
    how: 'कसं वापरायचं', more: 'आणखी टूल्स मराठीत', save: 'टूल सेव्ह करा', saved: 'सेव्ह आहे',
    file: 'तुमची फाइल याच डिव्हाइसवर राहते. काहीही अपलोड होत नाही.', typed: 'तुम्ही भरलेली माहिती याच डिव्हाइसवर राहते.', youtube: 'तुमचा मजकूर याच ब्राउझरमध्ये राहतो. व्हिडिओ YouTube वरून चालतो.', free: 'मोफत, साइन-अप नाही',
  },
  es: {
    skip: 'Ir al contenido', search: 'Buscar herramienta', menu: 'Menú', close: 'Cerrar',
    all: 'Todas las herramientas', byType: 'Herramientas por tipo', examHelp: 'Ayuda con formularios de India', account: 'Cuenta', theme: 'Claro u oscuro', about: 'Acerca de', privacy: 'Privacidad', support: 'Apoyar a ZutPat',
    how: 'Cómo se usa', more: 'Más herramientas en español', save: 'Guardar herramienta', saved: 'Guardada',
    file: 'Tu archivo se queda en este dispositivo. No se sube nada.', typed: 'Lo que escribes se queda en este dispositivo.', youtube: 'Tu texto se queda en este navegador. El video se ve desde YouTube.', free: 'Gratis, sin registro',
  },
  pt: {
    skip: 'Ir para o conteúdo', search: 'Buscar ferramenta', menu: 'Menu', close: 'Fechar',
    all: 'Todas as ferramentas', byType: 'Ferramentas por tipo', examHelp: 'Ajuda com formulários da Índia', account: 'Conta', theme: 'Claro ou escuro', about: 'Sobre', privacy: 'Privacidade', support: 'Apoiar o ZutPat',
    how: 'Como usar', more: 'Mais ferramentas em português', save: 'Salvar ferramenta', saved: 'Salva',
    file: 'Seu arquivo fica neste dispositivo. Nada é enviado.', typed: 'O que você digita fica neste dispositivo.', youtube: 'Seu texto fica neste navegador. O vídeo é exibido pelo YouTube.', free: 'Grátis, sem cadastro',
  },
  id: {
    skip: 'Langsung ke isi', search: 'Cari alat', menu: 'Menu', close: 'Tutup',
    all: 'Semua alat', byType: 'Alat menurut jenis', examHelp: 'Bantuan formulir ujian India', account: 'Akun', theme: 'Terang atau gelap', about: 'Tentang', privacy: 'Privasi', support: 'Dukung ZutPat',
    how: 'Cara memakai', more: 'Alat lain dalam bahasa Indonesia', save: 'Simpan alat', saved: 'Tersimpan',
    file: 'File Anda tetap di perangkat ini. Tidak ada yang diunggah.', typed: 'Yang Anda isi tetap di perangkat ini.', youtube: 'Teks Anda tetap di browser ini. Video diputar dari YouTube.', free: 'Gratis, tanpa daftar',
  },
};
