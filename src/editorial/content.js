export const GITHUB = 'https://github.com/FahmiRfld-Tech'
export const LINKEDIN = 'https://www.linkedin.com/in/m-fahmi-rifaldi-ba0653245/'
export const EMAIL = 'fahmirifaldi253@gmail.com'

export const chapters = [
  { id: 'prolog', label: ['Prolog', 'Prologue'] },
  { id: 'hallo-batam', label: ['AI', 'AI'] },
  { id: 'cireundeu', label: ['Komunitas', 'Community'] },
  { id: 'experience', label: ['Pengalaman', 'Experience'] },
  { id: 'lab', label: ['Lab', 'Lab'] },
  { id: 'contact', label: ['Kontak', 'Contact'] },
]

export function chapterNumber(id) {
  return String(chapters.findIndex(chapter => chapter.id === id) + 1).padStart(2, '0')
}

export const projectActions = {
  batam: ['Buka aplikasi asli', 'Open the live app'],
  clipper: ['Coba demo', 'Try the demo'],
  cireundeu: ['Buka portal', 'Explore the portal'],
  quran: ['Lihat prototipe', 'Explore the prototype'],
  rag: ['Baca kode', 'Read the code'],
  promptgate: ['Lihat repositori', 'View repository'],
}

export const labMeta = {
  clipper: ['AI Terapan · Multimedia', 'Applied AI · Multimedia'],
  quran: ['EdTech · Prototipe Web 3D', 'EdTech · 3D Web Prototype'],
  rag: ['Studi arsitektur · Django REST vs pgvector', 'Architecture study · Django REST vs pgvector'],
  promptgate: ['Keamanan & Keandalan AI · Middleware', 'AI Security & Reliability · Middleware'],
}

export const labProof = {
  clipper: ['2 jam → 4 menit', '2 hours → 4 min'],
  promptgate: ['<2 ms', '<2 ms'],
  rag: ['Studi R&D', 'R&D study'],
  quran: ['Prototipe', 'Prototype'],
}

export const heroHeadline = [
  [['Membangun sistem AI'], ['yang ', { accent: 'terverifikasi' }, ' dan'], ['teknologi yang'], [{ accent: 'membumi' }, ' bagi manusia.']],
  [['Building ', { accent: 'verified' }, ' AI'], ['systems and ', { accent: 'grounded' }], ['technology for people.']],
]

export const heroStageLabels = [
  ['Simulasi lokal', 'Local simulation'],
  ['Arsitektur & pengukuran', 'Architecture & measurements'],
]

export const heroStageNotes = [
  ['Contoh jawaban menautkan sumber resmi. RAG Trace memuat pengukuran produksi.', 'Example answers cite official sources. RAG Trace shows production measurements.'],
  ['Trace produksi dan desain SQL memiliki label bukti tersendiri.', 'The production trace and SQL design have separate evidence labels.'],
]

export const heroMetrics = [
  { number: ['<100 ms', '<100 ms'], label: ['Respons cache semantik', 'Semantic cache response'] },
  { number: ['2 jam → 4 menit', '2 hours → 4 min'], label: ['Waktu edit klip video', 'Video clip editing time'] },
  { number: ['3.000+', '3,000+'], label: ['Penghuni asrama dipimpin', 'Dorm residents led'] },
  { number: ['13', '13'], label: ['Anggota tim lintas disiplin', 'Cross-functional team members'] },
]

export const heroSummary = [
  'Saya merancang AI dengan jawaban yang bisa diperiksa dan produk web yang bisa dikelola komunitas sendiri.',
  'I build AI with verifiable answers and web products that communities can run themselves.',
]

export function formatDateRange(period, compact = false) {
  return period.replace(/\s*–\s*/g, compact ? '–' : ' – ')
}

export const chapterEyebrows = {
  cireundeu: ['Komunitas & Sistem Full-Stack', 'Community & Full-Stack Systems'],
  batam: ['AI Terapan & Arsitektur RAG', 'Applied AI & RAG Architecture'],
  lab: ['Laboratorium & Eksplorasi', 'Laboratory & Explorations'],
}

export const chapterTitles = {
  experience: ['Kepemimpinan & Pengalaman', 'Leadership & Experience'],
  lab: ['Laboratorium & Eksplorasi', 'Lab & explorations'],
  contact: ['Mari bangun sesuatu yang berguna.', 'Let’s build something useful.'],
}

export const resumeLabel = ['Lihat / Unduh CV (PDF)', 'View / Download CV (PDF)']
export const BATAM_UPGRADE = 'https://github.com/FahmiRfld-Tech/wisatabatam/commit/8d00c80ad07fab9232111d12e1b9a0651e41bb87'
export const batamEvidence = {
  href: 'https://github.com/FahmiRfld-Tech/wisatabatam/commit/02d2abb2cd4d4e766349f45b124d8cda0ff09ac5',
  label: ['Lihat commit', 'View commit'],
}
export const loadingLabel = ['Memuat…', 'Loading…']
