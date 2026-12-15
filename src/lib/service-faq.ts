import type { CharacterPose } from '@/components/visual/CharacterPerson';

export type ServiceFaq = { q: string; a: string; char: CharacterPose };

const YEARBOOK_SLUGS = ['yearbook-berteknologi-ar', 'buku-tahunan-sekolah-ar'];

const YEARBOOK_FAQS: ServiceFaq[] = [
  {
    q: 'Berapa lama estimasi produksi buku?',
    a: 'Rata-rata 2 hingga 3 bulan sejak sesi pemotretan selesai, tergantung kelengkapan data siswa dan proses approval dummy cetak.',
    char: 'wrist-device',
  },
  {
    q: 'Bagaimana cara siswa menikmati fitur AR?',
    a: 'Cukup scan penanda foto di halaman fisik menggunakan ponsel, video perpisahan atau behind-the-scenes langsung berputar!',
    char: 'thoughtful',
  },
  {
    q: 'Apakah bisa request konsep desain bebas?',
    a: 'Bisa banget! Tim desainer Satukelas membuat layout custom per angkatan, bukan template kaku yang pasaran.',
    char: 'editor',
  },
];

const GENERAL_FAQS: ServiceFaq[] = [
  {
    q: 'Apakah peralatan studio dibawa ke sekolah?',
    a: 'Ya, seluruh perlengkapan lighting studio profesional, audio wireless, dan kamera sinema dibawa langsung ke lokasi sekolah.',
    char: 'photographer',
  },
  {
    q: 'Bagaimana alur penyusunan rundown?',
    a: 'Kami susun jadwal pemotretan dan shooting bertahap per kelas agar kegiatan belajar di sekolah tetap berjalan nyaman.',
    char: 'director',
  },
  {
    q: 'Berapa format hasil akhir yang didapatkan?',
    a: 'Mulai dari master resolusi 4K untuk arsip sekolah, teaser vertikal untuk Instagram/TikTok, hingga format cetak eksklusif.',
    char: 'presenting',
  },
];

/** Blok FAQ halaman detail layanan; sumber yang sama untuk tampilan dan FAQPage. */
export function getServiceFaqs(slug: string): ServiceFaq[] {
  return YEARBOOK_SLUGS.includes(slug) ? YEARBOOK_FAQS : GENERAL_FAQS;
}
