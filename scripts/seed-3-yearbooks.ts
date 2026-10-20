/**
 * scripts/seed-3-yearbooks.ts
 *
 * Menambahkan 3 data buku digital contoh ke database/storage aktif
 * sesuai antarmuka CreateYearbookInput dan validasi halaman Contra.
 */
import { loadEnvConfig } from '@next/env';
loadEnvConfig(process.cwd());

import { getYearbooks, createYearbook } from '../src/lib/yearbook-management';
import { YearbookPage } from '../src/features/yearbooks/yearbook-data';

interface SampleBookDefinition {
  title: string;
  slug: string;
  schoolId: string;
  schoolName: string;
  cohort: string;
  year: number;
  edition: string;
  description: string;
  accent: string;
  secondary: string;
  paper: string;
  ink: string;
  featured: boolean;
  tags: string[];
  isPublished: boolean;
  pages: YearbookPage[];
}

const SAMPLE_YEARBOOKS: SampleBookDefinition[] = [
  {
    title: 'Lembayung Khatulistiwa',
    slug: 'lembayung-khatulistiwa-2026',
    schoolId: 'school-cakrawala',
    schoolName: 'SMA Cakrawala Surabaya',
    cohort: 'Angkatan XII',
    year: 2026,
    edition: 'Edisi Spesial Kelulusan 2026',
    description: 'Buku tahunan digital resmi SMA Cakrawala Surabaya angkatan XII dengan konsep warna senja Lembayung dan tata letak Contra Neo-brutalisme.',
    accent: '#FD5392',
    secondary: '#F86F64',
    paper: '#F8F6EF',
    ink: '#111111',
    featured: true,
    tags: ['SMA Cakrawala', 'Angkatan 2026', 'Surabaya', 'Lembayung', 'Neo-brutalism'],
    isPublished: true,
    pages: [
      {
        kind: 'front-cover',
        layout: 'cover',
        kicker: 'Angkatan XII · 2026',
        title: 'Lembayung\nKhatulistiwa',
        body: 'SMA Cakrawala Surabaya',
        accent: '#FD5392',
        number: 0,
      },
      {
        kind: 'inside-cover',
        layout: 'statement',
        kicker: 'Prakata Kepala Sekolah',
        title: 'Jadilah mercusuar di manapun ombak membawa kalian.',
        body: 'Tiga tahun di Cakrawala bukan sekadar menuntaskan kurikulum, melainkan menenun keberanian, empati, dan persahabatan yang abadi.',
        accent: '#F86F64',
        number: 1,
      },
      {
        kind: 'title',
        layout: 'statement',
        kicker: 'Bab 01 · Awal Kisah',
        title: 'Langkah pertama menembus gerbang utama.',
        body: 'Dari upacara perdana yang canggung hingga tawa lepas di kantin kejujuran, setiap sudut sekolah merekam jejak pertumbuhan kita.',
        accent: '#F6BF75',
        number: 2,
      },
      {
        kind: 'contents',
        layout: 'contents',
        kicker: 'Daftar Konten Buku',
        title: 'Navigasi Kenangan Angkatan XII',
        body: 'Rangkuman perjalanan kelas, galeri kegiatan, hingga lembar pesan penutup.',
        items: [
          '01. Prakata & Sambutan Dewan Guru',
          '02. Direktori Profil 8 Kelas Unggulan',
          '03. Kilas Balik Kegiatan & Proyek Sosial',
          '04. Galeri Festival Seni & Panggung Budaya',
          '05. Catatan Wali Kelas & Pesan Kelulusan',
        ],
        accent: '#FD5392',
        number: 3,
      },
      {
        kind: 'class',
        layout: 'portrait-grid',
        kicker: 'Kelas Unggulan · XII MIPA 1',
        title: 'Laboratorium Gagasan & Tawa',
        body: '36 jiwa pemberani yang menaklukkan rumus fisika sambil merencanakan masa depan tanpa batas.',
        items: [
          'Aditya Pratama (Ketua Kelas)',
          'Nabila Syahrani (Wakil)',
          'Farhan Ramadhan (Sekretaris)',
          'Kirana Putri (Bendahara)',
        ],
        accent: '#4150B1',
        number: 4,
      },
      {
        kind: 'gallery',
        layout: 'photo-grid',
        kicker: 'Dokumentasi Lapangan',
        title: 'Pesta Olahraga & Malam Akrab',
        body: 'Sorak suporter dari tribun selatan saat final basket antar angkatan 2025/2026.',
        items: [
          'Juara 1 Lomba Yel-Yel Cakrawala Cup',
          'Malam Keakraban di Villa Songgoriti',
          'Pentas Teater Musikal Cakrawala',
        ],
        accent: '#8766AC',
        number: 5,
      },
      {
        kind: 'message',
        layout: 'quote',
        kicker: 'Kutipan Angkatan XII',
        title: '“Kita tidak berpisah, kita hanya menyebar untuk menyinari dunia.”',
        body: 'Ditulis bersama oleh 284 wisudawan pada senja terakhir ujian nasional.',
        accent: '#FD5392',
        number: 6,
      },
      {
        kind: 'credits',
        layout: 'credits',
        kicker: 'Produksi & Redaksi',
        title: 'Kredit Penyusun & Tim Kreatif',
        body: 'Diterbitkan secara resmi oleh Divisi Buku Tahunan OSIS bersama Tim Dokumentasi Satukelas Projects.',
        items: [
          'Pemimpin Redaksi: Rizky Ananda',
          'Fotografi Utama: Tim Satukelas Projects',
          'Tata Letak & Desain: Divisi Media Kreatif OSIS',
          'Pengarah Artistik: Satukelas Studio Surabaya',
        ],
        accent: '#F86F64',
        number: 7,
      },
      {
        kind: 'back-cover',
        layout: 'cover',
        kicker: 'Penutup Buku Digital',
        title: 'Sampai Bertemu di Puncak Impian',
        body: 'SMA Cakrawala Surabaya · Angkatan 2026 · Hak Cipta Dilindungi',
        accent: '#FD5392',
        number: 8,
      },
    ],
  },
  {
    title: 'Arunika Sang Pemula',
    slug: 'arunika-sang-pemula-2026',
    schoolId: 'school-arunika',
    schoolName: 'SMK Arunika Kreatif',
    cohort: 'Angkatan IX',
    year: 2026,
    edition: 'Portofolio Kelulusan Vokasi 2026',
    description: 'Buku tahunan dan etalase karya digital lulusan SMK Arunika Kreatif jurusan Rekayasa Perangkat Lunak, DKV, dan Animasi.',
    accent: '#F6BF75',
    secondary: '#F86F64',
    paper: '#F8F6EF',
    ink: '#111111',
    featured: true,
    tags: ['SMK Arunika', 'Vokasi Kreatif', 'RPL & DKV', 'Karya Siswa', 'Surabaya'],
    isPublished: true,
    pages: [
      {
        kind: 'front-cover',
        layout: 'cover',
        kicker: 'Angkatan IX · 2026',
        title: 'Arunika\nSang Pemula',
        body: 'SMK Arunika Kreatif',
        accent: '#F6BF75',
        number: 0,
      },
      {
        kind: 'inside-cover',
        layout: 'statement',
        kicker: 'Manifesto Vokasi Kreatif',
        title: 'Karya kami bukan sekadar tugas akhir, ini adalah pembuktian.',
        body: 'Dari studio animasi hingga laboratorium perangkat lunak, kami mengasah keterampilan nyata untuk menjawab tantangan industri.',
        accent: '#F86F64',
        number: 1,
      },
      {
        kind: 'title',
        layout: 'statement',
        kicker: 'Bab 01 · Inkubasi Bakat',
        title: 'Ketika ide liar berubah menjadi prototipe berdaya guna.',
        body: 'Perjalanan panjang prototyping, revisi larut malam, dan kopi dingin yang menemani kelahiran karya-karya terbaik.',
        accent: '#FD5392',
        number: 2,
      },
      {
        kind: 'contents',
        layout: 'contents',
        kicker: 'Struktur Buku',
        title: 'Indeks Bab & Portofolio Angkatan',
        body: 'Jelajahi karya jurusan DKV, Rekayasa Perangkat Lunak, dan Animasi 3D.',
        items: [
          '01. Manifesto Kepala Sekolah & Mitra Industri',
          '02. Showcase Jurusan Animasi & Game Dev',
          '03. Portofolio Desain Komunikasi Visual',
          '04. Karya Inovasi Rekayasa Perangkat Lunak',
          '05. Direktori Lulusan Siap Kerja 2026',
        ],
        accent: '#F6BF75',
        number: 3,
      },
      {
        kind: 'class',
        layout: 'portrait-grid',
        kicker: 'Jurusan Unggulan · XII RPL 1',
        title: 'Para Penenun Logika Digital',
        body: '34 calon software engineer dan UI/UX designer yang telah merilis lebih dari 12 aplikasi fungsional.',
        items: [
          'Bima Sakti (Lead Programmer)',
          'Clarissa Audrey (Lead Designer)',
          'Daffa Alghifari (DevOps Enthusiast)',
          'Elvira Zahra (QA Specialist)',
        ],
        accent: '#4150B1',
        number: 4,
      },
      {
        kind: 'gallery',
        layout: 'photo-grid',
        kicker: 'Pameran Karya Industri',
        title: 'Arunika Creative Expo 2026',
        body: 'Dokumentasi stand pameran karya teknologi dan animasi di Grand Exhibition Hall.',
        items: [
          'Peluncuran Game Edukasi Karya Siswa',
          'Live Demo AR Buku Tahunan oleh Satukelas',
          'Sesi Pitching di Depan 15 Studio Kreatif',
        ],
        accent: '#8766AC',
        number: 5,
      },
      {
        kind: 'message',
        layout: 'quote',
        kicker: 'Pesan Mentor Industri',
        title: '“Teknologi terus berganti, tetapi integritas dan rasa ingin tahu adalah kompas abadi kalian.”',
        body: 'Disampaikan pada penutupan Arunika Final Showcase 2026.',
        accent: '#F6BF75',
        number: 6,
      },
      {
        kind: 'credits',
        layout: 'credits',
        kicker: 'Redaksi & Mitra',
        title: 'Tim Penyusun Dokumen Vokasi',
        body: 'Kolaborasi SMK Arunika Kreatif bersama Platform Buku Tahunan Digital Satukelas Projects.',
        items: [
          'Pengarah Proyek: Bpk. Haryo Tejo, S.Sn.',
          'Lead UI/UX Digital: Tim Satukelas Projects',
          'Dokumentasi Visual: Studio Multimedia Arunika',
        ],
        accent: '#FD5392',
        number: 7,
      },
      {
        kind: 'back-cover',
        layout: 'cover',
        kicker: 'Katalog Portofolio Selesai',
        title: 'Siap Melangkah ke Dunia Nyata',
        body: 'SMK Arunika Kreatif · Angkatan 2026 · Surabaya, Indonesia',
        accent: '#F6BF75',
        number: 8,
      },
    ],
  },
  {
    title: 'Gita Nawasena',
    slug: 'gita-nawasena-2026',
    schoolId: 'school-nawasena',
    schoolName: 'SMA Nawasena Nusantara',
    cohort: 'Angkatan XXVIII',
    year: 2026,
    edition: 'Antologi Tiga Warsa 2026',
    description: 'Buku tahunan digital SMA Nawasena Nusantara yang merekam dinamika 10 kelas, prestasi seni budaya, dan catatan persahabatan 340 siswa.',
    accent: '#4150B1',
    secondary: '#8766AC',
    paper: '#F8F6EF',
    ink: '#111111',
    featured: true,
    tags: ['SMA Nawasena', 'Angkatan XXVIII', 'Seni & Debat', 'Prestasi', 'Surabaya'],
    isPublished: true,
    pages: [
      {
        kind: 'front-cover',
        layout: 'cover',
        kicker: 'Angkatan XXVIII · 2026',
        title: 'Gita\nNawasena',
        body: 'SMA Nawasena Nusantara',
        accent: '#4150B1',
        number: 0,
      },
      {
        kind: 'inside-cover',
        layout: 'statement',
        kicker: 'Harmoni Tiga Warsa',
        title: 'Sebuah simfoni yang digubah dari keberagaman dan mimpi bersama.',
        body: 'Di bawah naungan Nawasena, kita belajar bahwa harmoni terindah lahir ketika setiap suara diberi ruang untuk bernyanyi.',
        accent: '#8766AC',
        number: 1,
      },
      {
        kind: 'title',
        layout: 'statement',
        kicker: 'Bab 01 · Melodi Awal',
        title: 'Dari nada sumbang hingga komposisi yang memukau.',
        body: 'Mengukir prestasi akademik, piala kejuaraan debat, hingga panggung seni berkelas nasional yang mengguncang kota.',
        accent: '#FD5392',
        number: 2,
      },
      {
        kind: 'contents',
        layout: 'contents',
        kicker: 'Struktur Antologi',
        title: 'Rangkaian Perjalanan Angkatan XXVIII',
        body: '10 kelas, 340 kisah, dan satu keluarga besar yang tak terpisahkan.',
        items: [
          '01. Salam Pembuka Pengurus Yayasan & Kepala Sekolah',
          '02. Profil & Potret 10 Kelas Angkatan XXVIII',
          '03. Catatan Prestasi Nasional & Internasional',
          '04. Galeri Nawasena Festival Budaya & Teater',
          '05. Surat Terbuka untuk Masa Depan',
        ],
        accent: '#4150B1',
        number: 3,
      },
      {
        kind: 'class',
        layout: 'portrait-grid',
        kicker: 'Kelas Bahasa & Budaya · XII BB',
        title: 'Pena Emas & Duta Budaya',
        body: 'Komunitas pemikir kritis yang menguasai empat bahasa dan melestarikan kekayaan sastra nusantara.',
        items: [
          'Gibran Mahardika (Ketua Angkatan)',
          'Haura Safira (Duta Debat Nasional)',
          'Irfan Maulana (Penulis Naskah)',
          'Jasmine Kirana (Koordinator Teater)',
        ],
        accent: '#FD5392',
        number: 4,
      },
      {
        kind: 'gallery',
        layout: 'photo-grid',
        kicker: 'Pentas Akbar',
        title: 'Nawasena Music & Cultural Fest',
        body: 'Malam puncak peringatan lustrum sekolah dengan tata panggung megah dan orkestra siswa binaan.',
        items: [
          'Penampilan Orkestra Kolosal Nawasena',
          'Tari Saman Spektakuler Angkatan XXVIII',
          'Pelepasan 1000 Lampion Harapan',
        ],
        accent: '#F86F64',
        number: 5,
      },
      {
        kind: 'message',
        layout: 'quote',
        kicker: 'Pesan Perpisahan Dewan Guru',
        title: '“Terbanglah tinggi seperti garuda, tapi jangan lupakan tanah tempat sayap kalian pertama kali mengembang.”',
        body: 'Dikutip dari pidato pelepasan wisuda SMA Nawasena Nusantara 2026.',
        accent: '#4150B1',
        number: 6,
      },
      {
        kind: 'credits',
        layout: 'credits',
        kicker: 'Kolofon & Redaksi',
        title: 'Penyusun Buku Tahunan Digital Angkatan XXVIII',
        body: 'Dikerjakan dengan dedikasi tinggi oleh Dewan Redaksi Nawasena bersama Satukelas Projects.',
        items: [
          'Pimpinan Redaksi: Kevin Danuarta',
          'Fotografi & Arsip: Tim Satukelas Surabaya',
          'Teknologi Digital Reader: Satukelas Next.js Engine',
        ],
        accent: '#8766AC',
        number: 7,
      },
      {
        kind: 'back-cover',
        layout: 'cover',
        kicker: 'Akhir Catatan Digital',
        title: 'Nawasena Abadi di Ingatan',
        body: 'SMA Nawasena Nusantara · Surabaya · Kelas 2026',
        accent: '#4150B1',
        number: 8,
      },
    ],
  },
];

async function main() {
  console.log('--- Inisialisasi 3 Data Buku Digital Contoh ---');
  const existing = await getYearbooks();
  console.log(`Buku yang sudah tersimpan saat ini: ${existing.length} buku`);

  const createdIds: string[] = [];

  for (const sample of SAMPLE_YEARBOOKS) {
    const found = existing.find((y) => y.slug === sample.slug);
    if (found) {
      console.log(`[SKIP] Buku dengan slug "${sample.slug}" sudah ada (ID: ${found.id}).`);
      createdIds.push(found.id);
      continue;
    }

    console.log(`[CREATE] Membuat buku digital: "${sample.title}" (${sample.schoolName})...`);
    const created = await createYearbook({
      title: sample.title,
      slug: sample.slug,
      schoolId: sample.schoolId,
      schoolName: sample.schoolName,
      cohort: sample.cohort,
      year: sample.year,
      edition: sample.edition,
      description: sample.description,
      accent: sample.accent,
      secondary: sample.secondary,
      paper: sample.paper,
      ink: sample.ink,
      featured: sample.featured,
      tags: sample.tags,
      isPublished: sample.isPublished,
      pages: sample.pages,
    });

    console.log(`[SUCCESS] Buku "${created.title}" berhasil disimpan (ID: ${created.id}, total ${created.pages.length} halaman).`);
    createdIds.push(created.id);
  }

  const finalCatalog = await getYearbooks();
  console.log(`\nSelesai! Total buku dalam katalog saat ini: ${finalCatalog.length} buku.`);
}

main().catch((err) => {
  console.error('Gagal membuat contoh buku digital:', err);
  process.exit(1);
});
