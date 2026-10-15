export type YearbookPageKind =
  | 'front-cover'
  | 'inside-cover'
  | 'title'
  | 'contents'
  | 'class'
  | 'gallery'
  | 'message'
  | 'credits'
  | 'back-cover';

export type YearbookPageLayout =
  | 'cover'
  | 'statement'
  | 'contents'
  | 'portrait-grid'
  | 'photo-grid'
  | 'quote'
  | 'credits';

export interface YearbookPhoto {
  src: string;
  alt: string;
  caption?: string;
}

export type YearbookPagePhoto = YearbookPhoto;

export interface YearbookPage {
  number: number;
  kind: YearbookPageKind;
  layout: YearbookPageLayout;
  kicker: string;
  title: string;
  body?: string;
  quote?: string;
  items?: string[];
  photos?: YearbookPhoto[];
  accent?: string;
}

export interface DemoYearbook {
  id: string;
  slug: string;
  title: string;
  schoolId: string;
  schoolName: string;
  cohort: string;
  year: number;
  edition: string;
  description: string;
  coverImage?: string;
  accent: string;
  secondary: string;
  paper: string;
  ink: string;
  featured: boolean;
  tags: string[];
  pages: YearbookPage[];
}

export type Yearbook = DemoYearbook;

type PageDraft = Omit<YearbookPage, 'number'>;

function numberedPages(pages: PageDraft[]): YearbookPage[] {
  return pages.map((page, number) => ({ ...page, number }));
}

export const DEMO_YEARBOOKS: DemoYearbook[] = [
  {
    id: 'demo-yb-01',
    slug: 'ruang-bertumbuh-2026',
    title: 'Ruang Bertumbuh',
    schoolId: 'school-cakrawala',
    schoolName: 'Sekolah Demo Cakrawala',
    cohort: 'Angkatan 2026',
    year: 2026,
    edition: 'Prototipe Editorial 01',
    description: 'Demo reader dengan ritme editorial hangat, halaman kelas, galeri kegiatan, dan pesan penutup.',
    accent: '#FD5392',
    secondary: '#4150B1',
    paper: '#FFF9F1',
    ink: '#111111',
    featured: true,
    tags: ['Editorial', 'AR-ready', '12 halaman demo'],
    pages: numberedPages([
      { kind: 'front-cover', layout: 'cover', kicker: 'Angkatan 2026', title: 'Ruang\nBertumbuh', body: 'Sekolah Demo Cakrawala', accent: '#FD5392' },
      { kind: 'inside-cover', layout: 'statement', kicker: 'Catatan pembuka', title: 'Kita datang sebagai nama, pulang sebagai cerita.', body: 'Satu tahun terakhir dirangkum sebagai ruang untuk bertemu, mencoba, gagal, lalu tumbuh bersama.', accent: '#F6BF75' },
      { kind: 'title', layout: 'statement', kicker: 'Bab 01 / Awal', title: 'Setiap lorong menyimpan versi kecil dari kita.', body: 'Halaman demonstrasi ini menunjukkan bagaimana narasi, foto, dan identitas angkatan dapat hidup dalam reader digital.', accent: '#4150B1' },
      { kind: 'contents', layout: 'contents', kicker: 'Daftar isi', title: 'Isi buku', items: ['01 — Wajah angkatan', '02 — Cerita kelas', '03 — Hari-hari di sekolah', '04 — Pesan untuk masa depan'], accent: '#F86F64' },
      { kind: 'class', layout: 'portrait-grid', kicker: 'Bab 02 / Kelas', title: 'XII IPA 1', body: 'Komposisi contoh untuk foto siswa dan identitas kelas.', items: ['Alya', 'Bima', 'Citra', 'Damar', 'Elang', 'Farah'], accent: '#FD5392' },
      { kind: 'class', layout: 'quote', kicker: 'Suara kelas', title: '“Yang akan dirindukan bukan bel pulang, tetapi alasan untuk tetap tinggal.”', body: '— Kutipan demonstrasi', accent: '#8766AC' },
      { kind: 'gallery', layout: 'photo-grid', kicker: 'Bab 03 / Kegiatan', title: 'Di antara agenda dan tawa', body: 'Slot dokumentasi kegiatan sekolah, organisasi, dan momen spontan.', items: ['Pentas seni', 'Praktikum', 'Class meeting', 'Hari terakhir'], accent: '#F6BF75' },
      { kind: 'gallery', layout: 'statement', kicker: 'Catatan visual', title: 'Foto besar untuk momen yang tidak perlu banyak kata.', body: 'Area ini akan memakai image derivative teroptimasi ketika konten produksi tersedia.', accent: '#D77185' },
      { kind: 'message', layout: 'quote', kicker: 'Bab 04 / Pesan', title: 'Bawa keberanian mencoba ke mana pun langkah berikutnya pergi.', quote: 'Kita mungkin memilih jalan berbeda, tetapi pernah bertumbuh di ruang yang sama.', accent: '#4150B1' },
      { kind: 'message', layout: 'statement', kicker: 'Untuk masa depan', title: 'Sampai bertemu sebagai versi yang lebih berani.', body: 'Halaman pesan dan tanda tangan dapat dihubungkan ke media AR pada versi produksi.', accent: '#FD5392' },
      { kind: 'credits', layout: 'credits', kicker: 'Kredit prototipe', title: 'Dibuat untuk menguji pengalaman membaca.', items: ['Konsep: Satukelas Projects', 'Konten: Data demonstrasi', 'Status: Bukan publikasi sekolah nyata'], accent: '#F6BF75' },
      { kind: 'back-cover', layout: 'cover', kicker: 'Satukelas Projects', title: 'Satu kelas.\nBanyak cerita.', body: 'Akhir buku / Prototipe', accent: '#4150B1' },
    ]),
  },
  {
    id: 'demo-yb-02',
    slug: 'frekuensi-kita-2025',
    title: 'Frekuensi Kita',
    schoolId: 'school-arunika',
    schoolName: 'Sekolah Demo Arunika',
    cohort: 'Angkatan 2025',
    year: 2025,
    edition: 'Prototipe Pop 02',
    description: 'Eksplorasi visual berenergi tinggi dengan blok warna, pesan singkat, dan layout galeri modular.',
    accent: '#F86F64',
    secondary: '#8766AC',
    paper: '#FFFDF8',
    ink: '#111111',
    featured: false,
    tags: ['Pop editorial', 'Mobile-first', '10 halaman demo'],
    pages: numberedPages([
      { kind: 'front-cover', layout: 'cover', kicker: 'Angkatan 2025', title: 'Frekuensi\nKita', body: 'Sekolah Demo Arunika', accent: '#F86F64' },
      { kind: 'inside-cover', layout: 'statement', kicker: 'Pembuka', title: 'Berbeda suara, tetap satu frekuensi.', body: 'Sebuah prototipe untuk menguji ritme halaman yang lebih berani.', accent: '#8766AC' },
      { kind: 'contents', layout: 'contents', kicker: 'Daftar isi', title: 'Gelombang cerita', items: ['01 — Sinyal pertama', '02 — Orang-orang di dalamnya', '03 — Momen paling nyaring', '04 — Fade out'], accent: '#F6BF75' },
      { kind: 'class', layout: 'portrait-grid', kicker: 'Wajah angkatan', title: 'Satu frame, enam cerita', body: 'Slot foto contoh untuk menilai kepadatan dan keterbacaan.', items: ['Nara', 'Oka', 'Prita', 'Raka', 'Sena', 'Tari'], accent: '#F86F64' },
      { kind: 'gallery', layout: 'photo-grid', kicker: 'Kegiatan', title: 'Volume dinaikkan', items: ['Panggung', 'Lapangan', 'Studio', 'Kantin'], accent: '#4150B1' },
      { kind: 'message', layout: 'quote', kicker: 'Pesan', title: '“Putar lagi saat rindu mulai terdengar.”', body: '— Kutipan demonstrasi', accent: '#FD5392' },
      { kind: 'gallery', layout: 'statement', kicker: 'Jeda', title: 'Kadang halaman paling tenang justru paling lama tinggal.', body: 'Layout ini memberi ruang untuk satu dokumentasi hero.', accent: '#F6BF75' },
      { kind: 'message', layout: 'quote', kicker: 'Penutup', title: 'Kita tidak hilang. Hanya berpindah kanal.', quote: 'Sampai bertemu di frekuensi berikutnya.', accent: '#8766AC' },
      { kind: 'credits', layout: 'credits', kicker: 'Kredit prototipe', title: 'Data demonstrasi', items: ['Tanpa data sekolah nyata', 'Tanpa unggahan PDF', 'Tanpa koneksi database'], accent: '#F86F64' },
      { kind: 'back-cover', layout: 'cover', kicker: 'Satukelas Projects', title: 'Tetap\nterhubung.', body: 'Akhir buku / Prototipe', accent: '#8766AC' },
    ]),
  },
  {
    id: 'demo-yb-03',
    slug: 'arsip-hari-ini-2024',
    title: 'Arsip Hari Ini',
    schoolId: 'school-nawasena',
    schoolName: 'Sekolah Demo Nawasena',
    cohort: 'Angkatan 2024',
    year: 2024,
    edition: 'Prototipe Arsip 03',
    description: 'Konsep seperti indeks arsip: tipografi tegas, struktur dokumenter, dan urutan baca yang tenang.',
    accent: '#F6BF75',
    secondary: '#D77185',
    paper: '#F4F0E8',
    ink: '#111111',
    featured: false,
    tags: ['Arsip', 'Dokumenter', '8 halaman demo'],
    pages: numberedPages([
      { kind: 'front-cover', layout: 'cover', kicker: 'Dokumen 2024', title: 'Arsip\nHari Ini', body: 'Sekolah Demo Nawasena', accent: '#F6BF75' },
      { kind: 'inside-cover', layout: 'statement', kicker: 'Nomor arsip / 001', title: 'Yang biasa hari ini akan menjadi berharga nanti.', body: 'Pembuka singkat untuk membangun nada dokumenter.', accent: '#D77185' },
      { kind: 'contents', layout: 'contents', kicker: 'Indeks', title: 'Urutan dokumen', items: ['001 — Individu', '002 — Kelompok', '003 — Peristiwa', '004 — Catatan akhir'], accent: '#4150B1' },
      { kind: 'class', layout: 'portrait-grid', kicker: 'Dokumen / Individu', title: 'Wajah-wajah yang hadir', items: ['Bagas', 'Gina', 'Hana', 'Iqbal', 'Jihan', 'Keenan'], accent: '#F6BF75' },
      { kind: 'gallery', layout: 'photo-grid', kicker: 'Dokumen / Peristiwa', title: 'Empat bukti kebersamaan', items: ['Upacara', 'Pameran', 'Pertandingan', 'Perpisahan'], accent: '#D77185' },
      { kind: 'message', layout: 'quote', kicker: 'Catatan akhir', title: '“Jangan biarkan hari ini lewat tanpa diberi nama.”', body: '— Kutipan demonstrasi', accent: '#4150B1' },
      { kind: 'credits', layout: 'credits', kicker: 'Keterangan', title: 'Arsip demonstrasi', items: ['Disusun untuk pengujian UI', 'Semua nama bersifat contoh', 'Belum terhubung CMS'], accent: '#F6BF75' },
      { kind: 'back-cover', layout: 'cover', kicker: 'Dokumen selesai', title: 'Simpan\nyang berarti.', body: 'Akhir buku / Prototipe', accent: '#D77185' },
    ]),
  },
];

export function getYearbookBySlug(slug: string): DemoYearbook | undefined {
  return DEMO_YEARBOOKS.find((yearbook) => yearbook.slug === slug);
}

/**
 * Returns digital yearbooks strictly isolated for the authenticated member.
 * Only yearbooks matching member's schoolId AND assignedYearbookIds are returned.
 * If member is anonymous (null/undefined), missing schoolId, or has no assigned yearbooks, returns empty array.
 */
export function getYearbooksForMember(
  member: { schoolId: string; assignedYearbookIds?: string[] } | null | undefined,
): DemoYearbook[] {
  if (!member || !member.schoolId) return [];
  const assigned = Array.isArray(member.assignedYearbookIds)
    ? member.assignedYearbookIds
    : [];
  return DEMO_YEARBOOKS.filter(
    (yearbook) => yearbook.schoolId === member.schoolId && assigned.includes(yearbook.id),
  );
}

/**
 * Returns a yearbook by slug ONLY if it belongs to the authenticated member's school
 * AND is explicitly assigned to that member.
 * If the member is anonymous, or if the slug belongs to another school (cross-school access),
 * or if the book is not assigned to this member, returns null (uniform denial).
 */
export function getYearbookBySlugForMember(
  slug: string,
  member: { schoolId: string; assignedYearbookIds?: string[] } | null | undefined,
): DemoYearbook | null {
  if (!member || !member.schoolId) return null;
  const yearbook = DEMO_YEARBOOKS.find((item) => item.slug === slug);
  if (!yearbook) return null;
  if (yearbook.schoolId !== member.schoolId) return null;
  const assigned = Array.isArray(member.assignedYearbookIds)
    ? member.assignedYearbookIds
    : [];
  if (!assigned.includes(yearbook.id)) return null;
  return yearbook;
}
