export interface MetricInfo {
  id: 'schools' | 'cities' | 'yearbooks' | 'concepts';
  count: string;
  label: string;
  badge: string;
  accentColor: string;
  badgeColor: string;
  description: string;
  highlights: string[];
  subtitle: string;
}

export type StandardConceptCategory = 'editorial' | 'outdoor' | 'retro' | 'creative';
export type ConceptCategoryType = StandardConceptCategory | (string & {});

export interface ConceptCategory {
  id: string;
  label: string;
  description?: string;
  is_default?: boolean;
}

export interface ConceptItem {
  id: string;
  title: string;
  category: ConceptCategoryType;
  categoryLabel: string;
  tagline: string;
  description: string;
  colorPalette: { hex: string; name: string }[];
  photos: { url: string; caption: string }[];
  videoUrl?: string;
  videoLabel?: string;
  wardrobeGuide: string;
  location: string;
  badgeText: string;
}

export const IMPACT_METRICS: Record<string, MetricInfo> = {
  schools: {
    id: 'schools',
    count: '65+',
    label: 'Sekolah Terlayani',
    badge: 'Terpercaya',
    accentColor: 'bg-[#FFBD12]',
    badgeColor: 'bg-black text-[#FFBD12]',
    subtitle: 'SMA, SMK, dan SMP di berbagai daerah',
    description: 'Dipercaya oleh puluhan sekolah unggulan negeri dan swasta untuk mengabadikan momen perjalanan angkatan dalam standar karya terbaik.',
    highlights: [
      'SMA Negeri 5 Surabaya',
      'SMA Katolik St. Louis 1',
      'SMA Negeri 1 Surabaya',
      'SMA Petra 1 Surabaya',
      'SMA Negeri 2 Malang',
      'SMA Kristen Gloria 1',
      'SMK Telkom Malang',
      'SMA Al Hikmah Surabaya',
    ],
  },
  cities: {
    id: 'cities',
    count: '14+',
    label: 'Kota & Wilayah Jangkauan',
    badge: 'Lintas Wilayah',
    accentColor: 'bg-[#00C6AE]',
    badgeColor: 'bg-black text-[#00C6AE]',
    subtitle: 'Ekspedisi tim produksi ke sekolahmu',
    description: 'Tim Satukelas Projects membawa perlengkapan lighting studio profesional, fotografer, dan pengarah gaya langsung ke kotamu.',
    highlights: [
      'Surabaya',
      'Malang & Batu',
      'Sidoarjo',
      'Gresik',
      'Mojokerto',
      'Pasuruan',
      'Kediri',
      'Jember',
      'Madiun',
      'Denpasar (Bali)',
    ],
  },
  yearbooks: {
    id: 'yearbooks',
    count: '140+',
    label: 'Buku Tahunan Diproduksi',
    badge: 'Koleksi Nyata',
    accentColor: 'bg-[#FD5392]',
    badgeColor: 'bg-black text-[#FD5392]',
    subtitle: 'Fisik Hardcover & Flipbook Digital AR',
    description: 'Kombinasi cetak hardcover berbobot dengan penjilidan presisi tinggi serta akses flipbook digital terproteksi untuk setiap siswa.',
    highlights: [
      'Hardcover Art Carton 210gsm & 260gsm',
      'Finishing Spot UV, Foil Gold & Deboss',
      'Box Sleeve Eksklusif Kayu & Akrilik',
      'Teknologi Augmented Reality (AR) Video Scan',
      'Flipbook Digital Terproteksi Akun Siswa',
    ],
  },
  concepts: {
    id: 'concepts',
    count: '350+',
    label: 'Konsep Foto & Video',
    badge: 'Kreativitas Penuh',
    accentColor: 'bg-[#8766AC]',
    badgeColor: 'bg-black text-[#8766AC]',
    subtitle: 'Sesi Foto & Video Tematik',
    description: 'Ratusan konsep visual yang telah dieksplorasi bersama panitia sekolah, menciptakan yearbook yang berkarakter dan tak terlupakan.',
    highlights: [
      'Editorial & High-Fashion Studio',
      'Cinematic Golden Hour & Alam',
      'Nostalgia Retro 90s & Film Analog',
      'Creative Pop & Neon Night Vibe',
      'Aftermovie Dokumentasi Sinematik',
    ],
  },
};

export const DEFAULT_CONCEPT_CATEGORIES: ConceptCategory[] = [
  { id: 'editorial', label: 'Editorial Studio', description: 'Konsep foto studio formal, clean, dan terstruktur.', is_default: true },
  { id: 'outdoor', label: 'Cinematic Outdoor', description: 'Konsep outdoor alam terbuka, golden hour, dan sinematik.', is_default: true },
  { id: 'retro', label: 'Retro & Vintage', description: 'Konsep nostalgia era 80s/90s dengan nuansa hangat analog.', is_default: true },
  { id: 'creative', label: 'Creative Pop', description: 'Konsep eksperimental dengan warna kontras dan komposisi berani.', is_default: true },
];

export const CONCEPT_CATEGORIES = [
  { id: 'all', label: 'Semua Tema' },
  ...DEFAULT_CONCEPT_CATEGORIES,
];

export const CONCEPT_ITEMS: ConceptItem[] = [
  {
    id: 'concept-editorial-monochrome',
    title: 'The High-School Editorial',
    category: 'editorial',
    categoryLabel: 'Editorial Studio',
    tagline: 'Gaya sampul majalah fesyen dengan tata cahaya studio directional berkarakter kuat.',
    description: 'Konsep ini menitikberatkan pada pose formal modern, komposisi ruang bersih, dan ketajaman kontur seragam angkatan. Memberikan nuansa elegan dan timeless layaknya editorial majalah busana terkemuka.',
    badgeText: 'Paling Diminati',
    colorPalette: [
      { hex: '#1A1A1A', name: 'Obsidian Black' },
      { hex: '#F8F6EF', name: 'Paper Cream' },
      { hex: '#FD5392', name: 'Vibrant Magenta' },
      { hex: '#8766AC', name: 'Deep Lavender' },
    ],
    photos: [
      {
        url: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?q=80&w=1200&auto=format&fit=crop',
        caption: 'Sesi Potret Bersama Angkatan Studio Editorial',
      },
      {
        url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=1200&auto=format&fit=crop',
        caption: 'Detail Close-up Editorial Monokrom Siswa',
      },
      {
        url: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=1200&auto=format&fit=crop',
        caption: 'Komposisi Simetris Ruang Studio Minimalis',
      },
    ],
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    videoLabel: 'Putar Teaser Editorial Studio',
    wardrobeGuide: 'Blazer berstruktur rapi, setelan kemeja monokrom, sepatu oxford/boots kulit, dan aksen dasi formal.',
    location: 'Studio Tertutup Satukelas (Lighting Rig 3-Point Studio)',
  },
  {
    id: 'concept-golden-outdoor',
    title: 'Golden Hour Camp & Nostalgia',
    category: 'outdoor',
    categoryLabel: 'Cinematic Outdoor',
    tagline: 'Pencahayaan senja alami di alam terbuka dengan suasana akrab perkemahan angkatan.',
    description: 'Momen kebersamaan hangat dengan latar bukit hijau, tenda perkemahan, dan pendar mentari sore. Menghadirkan kesan persahabatan sejati yang natural tanpa pose kaku.',
    badgeText: 'Eksplorasi Alam',
    colorPalette: [
      { hex: '#E07A5F', name: 'Sunset Terracotta' },
      { hex: '#F4F1DE', name: 'Camp Sand' },
      { hex: '#3D405B', name: 'Twilight Navy' },
      { hex: '#81B29A', name: 'Pine Forest Green' },
    ],
    photos: [
      {
        url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=1200&auto=format&fit=crop',
        caption: 'Cahaya Senja Alami dan Suasana Hangat Perkemahan',
      },
      {
        url: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=1200&auto=format&fit=crop',
        caption: 'Tawa Lepas Siswa di Bawah Langit Sore',
      },
      {
        url: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=1200&auto=format&fit=crop',
        caption: 'Siluet Senja & Api Unggun Bersama',
      },
    ],
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    videoLabel: 'Putar Video Teaser Outdoor',
    wardrobeGuide: 'Jaket parka earth-tone, sweater wol rajut, kemeja flannel santai, denim wash, sepatu hiking.',
    location: 'Lahan Terbuka / Perbukitan Alam / Hutan Pinus',
  },
  {
    id: 'concept-retro-90s',
    title: '90s Cassette Club & Film Grain',
    category: 'retro',
    categoryLabel: 'Retro & Vintage',
    tagline: 'Sentuhan nostalgia dekade 90-an dengan tone hangat kamera analog dan properti kaset pita.',
    description: 'Membawa kembali pesona masa kejayaan kaset pita, walkman, mobil retro, dan jaket vintage. Diperkuat dengan grading warna film hangat dan tekstur grain yang autentik.',
    badgeText: 'Vibe Nostalgia',
    colorPalette: [
      { hex: '#D90429', name: 'Crimson Red' },
      { hex: '#EF233C', name: 'Cherry Pop' },
      { hex: '#EDF2F4', name: 'Retro Light' },
      { hex: '#2B2D42', name: 'Classic Charcoal' },
    ],
    photos: [
      {
        url: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=1200&auto=format&fit=crop',
        caption: 'Gaya Nostalgia 90s dengan Busana Vintage',
      },
      {
        url: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?q=80&w=1200&auto=format&fit=crop',
        caption: 'Properti Kaset Pita & Nuansa Analog',
      },
    ],
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    videoLabel: 'Putar Teaser Analog Vintage',
    wardrobeGuide: 'Track jacket retro oversized, jeans cutbray/baggy denim, kacamata bingkai tebal, topi bucket hat.',
    location: 'Gedung Kuno Kota Tua / Lapangan Basket Luar Ruangan',
  },
  {
    id: 'concept-neon-pop',
    title: 'Cyberpunk & Arcade Pop Glow',
    category: 'creative',
    categoryLabel: 'Creative Pop',
    tagline: 'Ledakan warna neon kontras tinggi dan pantulan gemerlap lampu malam perkotaan.',
    description: 'Konsep berani bagi angkatan yang dinamis dan berjiwa bebas. Menggunakan gel filter neon pink-cyan pada lampu strobo serta latar lampu LED gaming center.',
    badgeText: 'Futuristik Bold',
    colorPalette: [
      { hex: '#00F5D4', name: 'Cyan Neon' },
      { hex: '#7B2CBF', name: 'Electric Purple' },
      { hex: '#F72585', name: 'Hot Pink Neon' },
      { hex: '#10002B', name: 'Midnight Deep' },
    ],
    photos: [
      {
        url: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?q=80&w=1200&auto=format&fit=crop',
        caption: 'Pendar Lampu Neon Cyan & Pink di Malam Hari',
      },
      {
        url: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?q=80&w=1200&auto=format&fit=crop',
        caption: 'Pose Kasual Dinamis di Arena Arcade',
      },
    ],
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    videoLabel: 'Putar Teaser Neon Pop',
    wardrobeGuide: 'Streetwear kekinian, jaket bomber reflektif, grafis tee bold, sneakers chunky modern.',
    location: 'Arcade Arena / Rooftop Perkotaan Malam Hari',
  },
];
