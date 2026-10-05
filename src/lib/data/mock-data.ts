import { Article, PortfolioItem, ServiceItem, Lead, Testimonial, SiteSettings } from '@/types';

export const INITIAL_ARTICLES: Article[] = [];

export const INITIAL_SETTINGS: SiteSettings = {
  site_name: 'Satukelas Projects',
  tagline: 'Yearbook AR • Video Profile • After Movie • School Branding',
  description: 'Vendor kreatif spesialis Buku Tahunan Sekolah (AR), Video Profile, Dokumentasi Wisuda, dan After Movie berbasis di Surabaya, melayani sekolah di seluruh Indonesia.',
  whatsapp_number: '6281234567890',
  whatsapp_display: '+62 812-3456-7890',
  instagram_handle: '@satukelasprojects',
  instagram_url: 'https://instagram.com/satukelasprojects',
  tiktok_handle: '@satukelasprojects',
  tiktok_url: 'https://tiktok.com/@satukelasprojects',
  threads_handle: '@satukelasprojects',
  threads_url: 'https://threads.net/@satukelasprojects',
  email: 'satukelasprojects@gmail.com',
  address: 'Jl. Ahmad Yani No. 88, Wonokromo',
  city: 'Surabaya, Jawa Timur, Indonesia',
  hero_headline: 'Abadikan Jejak Masa Sekolah dengan Sentuhan Sinematik & Teknologi AR',
  hero_subheadline: 'Kami membantu sekolah, guru, dan panitia siswa menciptakan Buku Tahunan interaktif (Augmented Reality), Video Profile institusi bergengsi, serta Dokumentasi Wisuda berstandar siaran profesional.',
  ar_feature_active: true,
  seo_title: 'Satukelas Projects | Produksi Kreatif Sekolah',
  seo_description: 'Layanan buku tahunan, video profil, dokumentasi acara, dan materi visual sekolah dari Surabaya.',
  seo_keywords: 'buku tahunan sekolah, video profil sekolah, dokumentasi wisuda, Surabaya',
  seo_canonical_url: '',
  seo_image: '',
  seo_no_index: false,
};

export const INITIAL_SERVICES: ServiceItem[] = [
  {
    id: 'srv-1',
    slug: 'buku-tahunan-sekolah-ar',
    title: 'Buku Tahunan Sekolah (BTS) + AR',
    tagline: 'Bukan Sekadar Foto, Ini Kenangan yang Hidup',
    description: 'Konsep buku tahunan sekolah premium dengan cetakan hardcover anti-gores, layout editorial modern, dan fitur eksklusif Augmented Reality (AR) di mana foto siswa dapat bergerak dan bersuara saat di-scan kamera smartphone.',
    icon_name: 'BookOpen',
    badge: 'Paling Populer & Inovatif',
    image_url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=1200&auto=format&fit=crop',
    starting_price: 250000,
    featured: true,
    features: [
      'Fitur Augmented Reality (AR Scan Foto & Video Kenangan)',
      'Konsep & Moodboard Kustom Sesuai Karakter Angkatan',
      'Sesi Photoshoot Unlimited di Berbagai Lokasi Pilihan',
      'Hardcover Mewah, Jahit Benang Kuat, & Laminasi Doff/Glossy',
      'Desain Editorial Majalah Kreatif (Bukan Template Pasaran)',
      'Free Merchandise Box, Packaging Eksklusif & Link Flipbook Digital'
    ]
  },
  {
    id: 'srv-2',
    slug: 'video-profile-sekolah',
    title: 'Video Profile Institusi & PPDB',
    tagline: 'Representasi Visual Bergengsi untuk Akreditasi & PPDB',
    description: 'Produksi video profil sekolah dengan standar sinematik industri: kamera cinema 4K, aerial drone cinematic, naskah narasi terarah, audio scoring profesional, dan voice-over berpengalaman untuk mengangkat citra sekolah di mata calon wali murid.',
    icon_name: 'Video',
    badge: 'Rekomendasi Sekolah & Yayasan',
    image_url: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?q=80&w=1200&auto=format&fit=crop',
    starting_price: 7500000,
    featured: true,
    features: [
      'Peralatan Cinema 4K & Drone Pilot Tersertifikasi',
      'Penyusunan Script & Storyboard Kolaboratif dengan Tim Humas',
      'Wawancara Eksklusif Pimpinan Sekolah & Prestasi Siswa',
      'Color Grading Sinematik & Sound Design Imersif',
      'Output Video Versi Panjang (Full YouTube) & Teaser Vertikal (Reels/TikTok)'
    ]
  },
  {
    id: 'srv-3',
    slug: 'after-movie-event-sekolah',
    title: 'Event After Movie & Pensi',
    tagline: 'Euforia Pensi, Study Tour, & Prom Night yang Tak Terlupakan',
    description: 'Dokumentasi dinamis dan penuh energi untuk event pentas seni (Pensi), prom night kelulusan, camping, hingga study tour. Menangkap tawa, musik, panggung megah, dan kebersamaan menjadi satu video berkesan.',
    icon_name: 'Film',
    image_url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=1200&auto=format&fit=crop',
    starting_price: 4500000,
    featured: true,
    features: [
      'Multi-Kamera Lapangan High-Speed Slow Motion',
      'Audio Recording Langsung dari Soundboard Mixer Panggung',
      'Editing Cepat & Trendy Cocok untuk Sosial Media',
      'Full Coverage Behind-the-Scene & Reaksi Penonton'
    ]
  },
  {
    id: 'srv-4',
    slug: 'wisuda-livestreaming',
    title: 'Dokumentasi Wisuda & Live Streaming',
    tagline: 'Momen Kelulusan Khidmat dengan Siaran Multi-Kamera Full HD',
    description: 'Layanan lengkap wisuda dan pelepasan siswa: siaran langsung YouTube Multi-Cam Full HD tanpa jeda, sistem audio jernih, photo booth studio mini di venue, serta paket foto ijazah dan pengalungan gordon instan.',
    icon_name: 'Radio',
    image_url: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=1200&auto=format&fit=crop',
    starting_price: 5500000,
    featured: false,
    features: [
      'Multi-Kamera Switcher (3-4 Kamera Broadcast)',
      'Grafis Nama Siswa & Logo Sekolah Live on Screen',
      'Back-up Internet Dedicated Khusus Streaming',
      'Foto Booth Cetak Kilat untuk Orang Tua & Wisudawan'
    ]
  },
  {
    id: 'srv-5',
    slug: 'school-branding-merchandise',
    title: 'School Branding & Merch',
    tagline: 'Membangun Identitas Visual Sekolah yang Modern',
    description: 'Pembuatan identitas visual angkatan dan sekolah: jaket varsity angkatan, hoodie, lanyard eksklusif, buku agenda sekolah, tote bag kanvas, hingga suvenir wisuda berkelas.',
    icon_name: 'Sparkles',
    image_url: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=1200&auto=format&fit=crop',
    starting_price: 85000,
    featured: false,
    features: [
      'Bahan Premium & Sablon/Bordir Komputer Presisi',
      'Konsultasi Desain Grafis & Logo Angkatan Gratis',
      'Packaging Custom dengan Branding Sekolah'
    ]
  }
];

export const INITIAL_PORTFOLIO: PortfolioItem[] = [
  {
    id: 'port-1',
    title: 'Yearbook "Nostalgia Rekah" SMAN 5 Surabaya',
    slug: 'nostalgia-rekah-sman-5-surabaya',
    school_name: 'SMA Negeri 5 Surabaya',
    category: 'yearbook',
    year: 2025,
    description: 'Konsep buku tahunan bernuansa retro warm dengan sentuhan editorial urban modern. Dilengkapi dengan 40+ titik Augmented Reality (AR) di setiap halaman kelas yang memutar video pesan kenangan siswa saat di-scan.',
    cover_image: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?q=80&w=1200&auto=format&fit=crop',
    gallery_images: [
      'https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=1200&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?q=80&w=1200&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=1200&auto=format&fit=crop'
    ],
    video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    has_ar: true,
    featured: true,
    client_feedback: 'Fitur AR-nya bikin semua anak heboh dan orang tua kagum! Kualitas cetaknya tebal dan warnanya tajam persis seperti foto aslinya.',
    created_at: '2025-05-15'
  },
  {
    id: 'port-2',
    title: 'Official School Profile "Lentera Generasi"',
    slug: 'school-profile-sma-st-louis-1',
    school_name: 'SMA Katolik St. Louis 1 Surabaya',
    category: 'video-profile',
    year: 2025,
    description: 'Produksi video profil institusi untuk akreditasi dan promosi penerimaan siswa baru (PPDB). Menggabungkan sudut pandang drone 4K di lapangan sekolah dengan wawancara alumni berprestasi internasional.',
    cover_image: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?q=80&w=1200&auto=format&fit=crop',
    gallery_images: [
      'https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=1200&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1580582932707-520aed937b7b?q=80&w=1200&auto=format&fit=crop'
    ],
    video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    has_ar: false,
    featured: true,
    client_feedback: 'Hasil videonya sangat elegan dan berwibawa. Sangat membantu menaikkan minat pendaftar PPDB tahun ini.',
    created_at: '2025-04-10'
  },
  {
    id: 'port-3',
    title: 'After Movie Pensi "Harmoni Cakrawala"',
    slug: 'pensi-harmoni-cakrawala-sman-2',
    school_name: 'SMA Negeri 2 Surabaya',
    category: 'after-movie',
    year: 2024,
    description: 'Video sinematik berdurasi 4 menit merangkum malam pentas seni tahunan dengan bintang tamu nasional. Dinamis, penuh pencahayaan panggung dramatis, dan sound design konser yang megah.',
    cover_image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=1200&auto=format&fit=crop',
    gallery_images: [
      'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=1200&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=1200&auto=format&fit=crop'
    ],
    has_ar: false,
    featured: true,
    client_feedback: 'Tim Satukelas gesit banget di lapangan! Videonya langsung rame di Reels dan TikTok sekolah.',
    created_at: '2024-11-20'
  },
  {
    id: 'port-4',
    title: 'Yearbook "Memoria Renaissance"',
    slug: 'memoria-renaissance-sman-1-surabaya',
    school_name: 'SMA Negeri 1 Surabaya',
    category: 'yearbook',
    year: 2024,
    description: 'Proyek buku tahunan dengan tema vintage botanical. Menggunakan kertas art carton premium 210gsm, box sleeve kayu eksklusif, dan kartu pos AR interaktif untuk setiap siswa.',
    cover_image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=1200&auto=format&fit=crop',
    gallery_images: [
      'https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=1200&auto=format&fit=crop'
    ],
    has_ar: true,
    featured: false,
    created_at: '2024-06-01'
  },
  {
    id: 'port-5',
    title: 'Wisuda & Pelepasan Siswa Angkatan 42',
    slug: 'wisuda-angkatan-42-sman-1-sidoarjo',
    school_name: 'SMA Negeri 1 Sidoarjo',
    category: 'wisuda',
    year: 2025,
    description: 'Dokumentasi komplit wisuda 360 siswa: Siaran langsung YouTube 3 kamera broadcast dengan lower-third nama siswa otomatis, audio mixer crystal clear, dan dokumentasi foto panggung beresolusi tinggi.',
    cover_image: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=1200&auto=format&fit=crop',
    gallery_images: [
      'https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=1200&auto=format&fit=crop'
    ],
    has_ar: false,
    featured: false,
    created_at: '2025-05-28'
  },
  {
    id: 'port-6',
    title: 'Merchandise Box & Varsity Angkatan 2025',
    slug: 'varsity-merch-smkn-1-surabaya',
    school_name: 'SMK Negeri 1 Surabaya',
    category: 'branding',
    year: 2025,
    description: 'Desain identitas grafis dan produksi 280 pcs jaket varsity bordir chenille tebal, totebag kanvas custom, dan stiker vinyl holographic untuk kenang-kenangan angkatan kelulusan.',
    cover_image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=1200&auto=format&fit=crop',
    gallery_images: [
      'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?q=80&w=1200&auto=format&fit=crop'
    ],
    has_ar: false,
    featured: false,
    created_at: '2025-03-12'
  }
];

export const INITIAL_TESTIMONIALS: Testimonial[] = [
  {
    id: 'test-1',
    author: 'Nabila Azzahra',
    role: 'Ketua Panitia Buku Tahunan',
    school: 'SMAN 5 Surabaya',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop',
    rating: 5,
    quote: 'Awalnya panitia bingung mau tema apa, tapi tim Satukelas bantu dari nol sampai konsep matang. Dan pas fitur AR-nya dicoba saat buku dibagikan, seisi aula langsung heboh! Keren parah.',
    year: 2025
  },
  {
    id: 'test-2',
    author: 'Drs. H. Bambang Irawan, M.Pd.',
    role: 'Wakil Kepala Sekolah Bidang Kesiswaan',
    school: 'SMA Negeri 2 Surabaya',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=200&auto=format&fit=crop',
    rating: 5,
    quote: 'Komunikasi tim Satukelas Projects sangat profesional dan tepat waktu. Video profil sekolah yang dihasilkan memberikan impresi luar biasa bagi akreditasi maupun branding yayasan.',
    year: 2025
  },
  {
    id: 'test-3',
    author: 'Kevin Chandra',
    role: 'Ketua OSIS',
    school: 'SMA Katolik St. Louis 1 Surabaya',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop',
    rating: 5,
    quote: 'After movie pensi kami beneran berasa nonton film bioskop. Color grading dan transisi beat-nya pas banget. Highly recommended untuk anak-anak SMA yang mau hasilnya gak kaku!',
    year: 2024
  }
];

export const PARTNER_SCHOOLS = [
  'SMA Negeri 5 Surabaya',
  'SMA Katolik St. Louis 1',
  'SMA Negeri 2 Surabaya',
  'SMA Negeri 1 Surabaya',
  'SMA Negeri 1 Sidoarjo',
  'SMA Santa Maria Surabaya',
  'SMK Negeri 1 Surabaya',
  'SMA Muhammadiyah 2 Surabaya'
];

export const INITIAL_LEADS: Lead[] = [
  {
    id: 'lead-1',
    name: 'Amanda Putri',
    school_name: 'SMA Negeri 6 Surabaya',
    role: 'Ketua Panitia BTS',
    whatsapp: '081298765432',
    email: 'amanda.bts@gmail.com',
    service_interest: 'buku-tahunan-sekolah-ar',
    estimated_graduates: 290,
    budget_range: 'Rp 250.000 - Rp 350.000 / buku',
    notes: 'Halo kak, ingin tanya pricelist untuk 290 siswa angkatan 2026. Tertarik banget sama fitur Augmented Reality-nya.',
    status: 'new',
    created_at: '2026-03-28 14:20'
  },
  {
    id: 'lead-2',
    name: 'Rian Firdaus',
    school_name: 'SMA Negeri 1 Gresik',
    role: 'Ketua OSIS',
    whatsapp: '085712348899',
    service_interest: 'after-movie-event-sekolah',
    notes: 'Mau konsultasi paket After Movie untuk acara Pensi bulan depan di Jatim Expo.',
    status: 'contacted',
    created_at: '2026-03-25 09:15'
  }
];
