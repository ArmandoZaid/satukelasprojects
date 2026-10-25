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
    id: 'concept-enola-vintage',
    title: 'Enola Holmes Detective Vintage',
    category: 'retro',
    categoryLabel: 'Retro & Vintage',
    tagline: 'Estetika detektif era Victoria klasik dengan palet cokelat hangat dan sentuhan intelektual.',
    description: 'Terinspirasi dari kisah detektif era akhir abad ke-19, konsep ini memadukan setelan tweed klasik, kemeja berkerah renda, suspender kulit, dan aksesoris vintage seperti kaca pembesar serta buku catatan kulit tua. Sangat disukai angkatan untuk menciptakan aura intelektual penuh pesona petualangan.',
    badgeText: 'Favorit Angkatan',
    colorPalette: [
      { hex: '#8C533E', name: 'Warm Saddle Brown' },
      { hex: '#D4A373', name: 'Tweed Khaki' },
      { hex: '#283618', name: 'Victorian Olive' },
      { hex: '#FAEDCD', name: 'Vintage Parchment' },
    ],
    photos: [
      {
        url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=1200&auto=format&fit=crop',
        caption: 'Pose Detektif Vintage dengan Busana Tweed dan Properti Buku Klasik',
      },
      {
        url: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?q=80&w=1200&auto=format&fit=crop',
        caption: 'Detail Pencahayaan Hangat Berlatar Perpustakaan Tua',
      },
    ],
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    videoLabel: 'Teaser Video Konsep Enola Holmes',
    wardrobeGuide: 'Vest atau blazer berbahan tweed/wool, kemeja putih berkerah, suspender kulit, celana chino cokelat, rok lipit vintage, topi beret atau flat cap, sepatu oxford kulit.',
    location: 'Perpustakaan bernuansa kayu klasik, bangunan bersejarah kolonial, atau studio foto berlatar rak buku antik.',
  },
  {
    id: 'concept-the-mob-noir',
    title: 'The Mob & Mafia Noir',
    category: 'creative',
    categoryLabel: 'Creative Pop',
    tagline: 'Aura misterius sinematik era sindikat klasik dengan permainan kontras cahaya dramatis.',
    description: 'Mengadopsi estetika sinema noir dekade 1920-an hingga 1940-an, konsep The Mob menampilkan postur percaya diri, setelan jas pinstripe gelap, topi fedora klasik, dan pencahayaan low-key yang tajam. Mencerminkan soliditas persahabatan yang kuat dan tak tergoyahkan.',
    badgeText: 'Sinematik Bold',
    colorPalette: [
      { hex: '#1A1A1A', name: 'Shadow Charcoal' },
      { hex: '#333333', name: 'Pinstripe Gray' },
      { hex: '#9E2A2B', name: 'Deep Crimson Accent' },
      { hex: '#F5F3E5', name: 'Soft Ivory' },
    ],
    photos: [
      {
        url: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=1200&auto=format&fit=crop',
        caption: 'Komposisi Angkatan The Mob Berjas Gelap dan Fedora',
      },
      {
        url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=1200&auto=format&fit=crop',
        caption: 'Pencahayaan Low-Key Dramatis Gaya Film Noir',
      },
    ],
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    videoLabel: 'Teaser Sinematik The Mob & Mafia',
    wardrobeGuide: 'Setelan jas formal hitam atau abu gelap, kemeja putih slim-fit, dasi hitam atau merah marun, topi fedora klasik, trench coat panjang, kacamata hitam retro.',
    location: 'Studio bertata cahaya rim lighting dramatis, basement industrial, tangga marmer gedung tua, atau lorong berpenerangan temaram.',
  },
  {
    id: 'concept-batik-adat-nusantara',
    title: 'Batik & Adat Nusantara',
    category: 'editorial',
    categoryLabel: 'Editorial Studio',
    tagline: 'Keanggunan kain tradisional Indonesia berpadu dengan tata letak editorial modern.',
    description: 'Merayakan kekayaan budaya nusantara melalui ragam motif batik tulis, batik kuning keemasan, serta busana adat daerah Jawa dan Nusantara yang dikemas secara kontemporer. Memperlihatkan bahwa busana tradisional tampil amat megah, modis, dan sarat kehormatan.',
    badgeText: 'Warisan Budaya',
    colorPalette: [
      { hex: '#C8963E', name: 'Kuning Soga Emas' },
      { hex: '#582F0E', name: 'Cokelat Kayu Jati' },
      { hex: '#7F4F24', name: 'Tanah Terracotta' },
      { hex: '#F7F4EA', name: 'Krem Kain Morie' },
    ],
    photos: [
      {
        url: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=1200&auto=format&fit=crop',
        caption: 'Potret Busana Etnik Batik Nusantara dengan Sorot Studio Elegan',
      },
      {
        url: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?q=80&w=1200&auto=format&fit=crop',
        caption: 'Ragam Motif Wastra Kain Tradisional Bernuansa Hangat',
      },
    ],
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    videoLabel: 'Teaser Harmoni Nusantara',
    wardrobeGuide: 'Kemeja batik sutra atau katun bermotif khas Nusantara, kebaya kutubaru modern, kain jarik wiru rapi, selop etnik, aksesoris bross keemasan minimalis.',
    location: 'Pendopo berukir kayu jati, museum budaya, taman berarsitektur etnik nusantara, atau studio foto berlatar anyaman tenun.',
  },
  {
    id: 'concept-skyblue-clouds',
    title: 'Skyblue & Cloud Horizons',
    category: 'outdoor',
    categoryLabel: 'Cinematic Outdoor',
    tagline: 'Keceriaan bersahaja di bawah langit biru cerah dengan aksen pastel dan angin sepoi.',
    description: 'Mengangkat keindahan lanskap langit terbuka pada siang menjelang sore hari. Dominasi palet biru muda segar, awan putih bersih, dan pencahayaan alami menghasilkan foto angkatan yang memancarkan optimisme, kebebasan, dan keceriaan persahabatan.',
    badgeText: 'Segar & Optimis',
    colorPalette: [
      { hex: '#8ECAE6', name: 'Clear Sky Blue' },
      { hex: '#219EBC', name: 'Deep Cyan Horizon' },
      { hex: '#FB8500', name: 'Sunburst Warmth' },
      { hex: '#FFFFFF', name: 'Pure Cloud White' },
    ],
    photos: [
      {
        url: 'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?q=80&w=1200&auto=format&fit=crop',
        caption: 'Keceriaan Siswa Berlatar Langit Biru Terbuka dan Awan Cerah',
      },
      {
        url: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?q=80&w=1200&auto=format&fit=crop',
        caption: 'Ekspresi Natural Persahabatan di Ruang Lapang Siang Hari',
      },
    ],
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    videoLabel: 'Teaser Video Skyblue Angkatan',
    wardrobeGuide: 'Busana bernuansa biru muda, kemeja putih bersih, celana linen krem, sneakers putih bersih, jaket denim wash lembut, kacamata hitam kasual.',
    location: 'Rooftop gedung bertingkat dengan pemandangan cakrawala luas, padang rumput berbukit, atau dermaga pantai di hari cerah.',
  },
  {
    id: 'concept-studio-polos-minimalis',
    title: 'Studio Polos Minimalis Guru & Siswa',
    category: 'editorial',
    categoryLabel: 'Editorial Studio',
    tagline: 'Potret bersih, fokus pada karakter alami dan ketulusan ekspresi pendidik maupun anak didik.',
    description: 'Konsep esensial yang mengutamakan kemurnian ekspresi wajah dan kedekatan emosional tanpa ornamen yang mengalihkan perhatian. Latar belakang polos netral dipadukan dengan pencahayaan softbox studio menghadirkan foto profil resmi sekolah yang anggun, humanis, dan berwibawa.',
    badgeText: 'Abadi & Timeless',
    colorPalette: [
      { hex: '#E9ECEF', name: 'Seamless Studio Grey' },
      { hex: '#495057', name: 'Slate Charcoal' },
      { hex: '#212529', name: 'Neutral Black' },
      { hex: '#F8F9FA', name: 'Soft Clean Light' },
    ],
    photos: [
      {
        url: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?q=80&w=1200&auto=format&fit=crop',
        caption: 'Potret Berwibawa Pendidik dan Guru dengan Latar Polos Minimalis',
      },
      {
        url: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=1200&auto=format&fit=crop',
        caption: 'Ekspresi Tulus dan Senyum Ramah Siswa di Studio Terstruktur',
      },
    ],
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    videoLabel: 'Dokumentasi Sesi Studio Pendidik',
    wardrobeGuide: 'Pendidik: Busana dinas atau batik resmi rapi, jas almamater, jilbab rapi serasi. Siswa/TK: Seragam khas sekolah tersetrika halus, sepatu pantofel atau sneakers rapi.',
    location: 'Studio portable Satukelas berlatar kertas seamless paper netral (putih gading, abu semen, atau abu lembut) yang dibawa langsung ke sekolah.',
  },
  {
    id: 'concept-piknik-kebun-asri',
    title: 'Piknik Kebun & Garden Gathering',
    category: 'outdoor',
    categoryLabel: 'Cinematic Outdoor',
    tagline: 'Suasana santai menggelar tikar di rerumputan hijau dengan keranjang buah dan camilan persahabatan.',
    description: 'Merayakan masa persahabatan sekolah melalui tema piknik taman yang asri dan akrab. Dilengkapi properti keranjang rotan, tikar kotak-kotak vichy, buku bacaan bergambar, buah segar, dan balon pastel yang membangkitkan senyum ceria tanpa kesan kaku.',
    badgeText: 'Ceria & Hangat',
    colorPalette: [
      { hex: '#588157', name: 'Fresh Garden Leaf' },
      { hex: '#A3B18A', name: 'Sage Meadow' },
      { hex: '#DDA15E', name: 'Wicker Basket Tan' },
      { hex: '#FEFAE0', name: 'Picnic Linen Cream' },
    ],
    photos: [
      {
        url: 'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?q=80&w=1200&auto=format&fit=crop',
        caption: 'Sesi Santai Bersama di Hamparan Rumput Hijau Taman Kota',
      },
      {
        url: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?q=80&w=1200&auto=format&fit=crop',
        caption: 'Properti Keranjang Piknik Anyaman dan Tawa Lepas Teman Sekelas',
      },
    ],
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    videoLabel: 'Behind The Scenes Piknik Angkatan',
    wardrobeGuide: 'Kemeja bermotif gingham atau kotak-kotak pastel, overall denim santai, dress katun motif floral lembut, topi jerami straw hat, sepatu kanvas santai.',
    location: 'Kebun raya kota, taman pinus terbuka, halaman rumput hijau asri sekolah, atau bukit berumput landai.',
  },
  {
    id: 'concept-olahraga-team-spirit',
    title: 'Olahraga & Sporty Team Spirit',
    category: 'outdoor',
    categoryLabel: 'Cinematic Outdoor',
    tagline: 'Energi dinamis, kekompakan tim, dan semangat sportivitas di arena pertandingan.',
    description: 'Mengabadikan kegigihan dan kebanggaan tim olahraga sekolah. Memadukan seragam jersey angkatan, lintasan atletik merah bata, lapangan basket outdoor, serta properti bola basket, raket, dan medali penghargaan untuk menghasilkan pose aksi yang penuh determinasi.',
    badgeText: 'Energetik & Kompak',
    colorPalette: [
      { hex: '#E63946', name: 'Athletic Crimson' },
      { hex: '#1D3557', name: 'Jersey Navy' },
      { hex: '#457B9D', name: 'Sport Cobalt' },
      { hex: '#F1FAEE', name: 'Court White' },
    ],
    photos: [
      {
        url: 'https://images.unsplash.com/photo-1526676037777-05a232554f77?q=80&w=1200&auto=format&fit=crop',
        caption: 'Semangat Kebersamaan Tim Atletik di Lapangan Olahraga',
      },
      {
        url: 'https://images.unsplash.com/photo-1519766304817-4f37bda74a29?q=80&w=1200&auto=format&fit=crop',
        caption: 'Pose Dinamis Siswa Membawa Properti Bola dan Jersey Sekolah',
      },
    ],
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    videoLabel: 'Video Teaser Semangat Sporty Angkatan',
    wardrobeGuide: 'Jersey tim olahraga sekolah, jaket track top olahraga, celana training/jogger sporty, headband elastis, wristband, kaos kaki bergaris atletik, sepatu lari/sneakers olahraga.',
    location: 'Stadion atletik terbuka, lapangan basket outdoor bercat warna cerah, tribun penonton stadion sekolah, atau gelanggang olahraga lokal.',
  },
  {
    id: 'concept-streetwear-urban-skate',
    title: 'Streetwear Urban Skate',
    category: 'creative',
    categoryLabel: 'Creative Pop',
    tagline: 'Ekspresi bebas anak muda perkotaan dengan gaya oversized, sneakers hype, dan grafiti jalanan.',
    description: 'Menonjolkan budaya jalanan perkotaan yang autentik dan digemari siswa masa kini. Kombinasi jaket bomber oversized, hoodie tebal, celana kargo multi-saku, papan skateboard, dan latar belakang mural dinding bertekstur industrial menjadikan foto tampak berani, berjiwa muda, dan modern.',
    badgeText: 'Trendi Kekinian',
    colorPalette: [
      { hex: '#111111', name: 'Asphalt Black' },
      { hex: '#FF5400', name: 'Safety Orange' },
      { hex: '#7209B7', name: 'Graffiti Purple' },
      { hex: '#E0E1DD', name: 'Concrete Grey' },
    ],
    photos: [
      {
        url: 'https://images.unsplash.com/photo-1509967419530-da38b4704bc6?q=80&w=1200&auto=format&fit=crop',
        caption: 'Gaya Streetwear Kasual di Sudut Koridor Grafiti Urban',
      },
      {
        url: 'https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?q=80&w=1200&auto=format&fit=crop',
        caption: 'Pose Keren dengan Jaket Oversized dan Papan Skateboard',
      },
    ],
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    videoLabel: 'Teaser Video Streetwear & Skate Vibes',
    wardrobeGuide: 'Hoodie oversized grafis, workwear jacket, cargo pants berkantung lebar, sepatu sneakers bertali kontras, bucket hat kanvas, rantai saku celana.',
    location: 'Skatepark perkotaan, dinding seni mural grafiti, area parkiran rooftop beton gedung, atau koridor gang perkotaan modern.',
  },
  {
    id: 'concept-profesi-workshirt-style',
    title: 'Profesi & Workshirt Kejuruan',
    category: 'creative',
    categoryLabel: 'Creative Pop',
    tagline: 'Kebanggaan kompetensi kejuruan dengan seragam kerja tangguh dan perlengkapan profesi impian.',
    description: 'Dirancang untuk mengapresiasi dedikasi dan keterampilan siswa sekolah menengah kejuruan. Memamerkan kemeja kerja (workshirt) berlencana instansi, apron bengkel kanvas, helm proyek, perkakas teknis, atau instrumen laboratorium yang merefleksikan kesiapan terjun ke industri masa depan.',
    badgeText: 'Siap Berkarya',
    colorPalette: [
      { hex: '#0D3B66', name: 'Industrial Navy' },
      { hex: '#F4A261', name: 'Safety Amber' },
      { hex: '#6B705C', name: 'Workwear Olive' },
      { hex: '#E76F51', name: 'Hazard Orange' },
    ],
    photos: [
      {
        url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=1200&auto=format&fit=crop',
        caption: 'Potret Kebanggaan Siswa SMK dengan Seragam Kerja Bengkel Teknis',
      },
      {
        url: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?q=80&w=1200&auto=format&fit=crop',
        caption: 'Kesiapan Menghadapi Dunia Industri Profesional Masa Depan',
      },
    ],
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    videoLabel: 'Video Profil Kejuruan & Siap Kerja',
    wardrobeGuide: 'Kemeja workshirt berkancing ganda dengan bordir nama angkatan, celana chino kerja tangguh, boots safety kulit, sarung tangan teknis, ID card lencana sekolah.',
    location: 'Bengkel permesinan sekolah, laboratorium teknologi modern, studio siaran kreatif, atau area instalasi manufaktur industri.',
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
    id: 'concept-stranger-things-80s',
    title: 'Stranger Things 80s Hawkins',
    category: 'retro',
    categoryLabel: 'Retro & Vintage',
    tagline: 'Petualangan misterius fiksi ilmiah dekade 80-an dengan lampu neon merah-biru dan sepeda BMX.',
    description: 'Terinspirasi dari nuansa serial kultus era 80-an di kota kecil Hawkins. Menghadirkan sepeda BMX vintage, jaket puffer retro, senter tangan berdaya sorot tajam, dan permainan lampu neon merah serta biru gelap yang memunculkan sensasi misteri petualangan persahabatan remaja.',
    badgeText: 'Sinematik Retro 80s',
    colorPalette: [
      { hex: '#9B2226', name: 'Hawkins Blood Red' },
      { hex: '#005F73', name: 'Upside Down Teal' },
      { hex: '#EE9B00', name: 'Retro Amber Glow' },
      { hex: '#0A9396', name: 'Night Mystery Blue' },
    ],
    photos: [
      {
        url: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?q=80&w=1200&auto=format&fit=crop',
        caption: 'Pencahayaan Neon Kontras Merah Biru Bergaya Sinematik 80s',
      },
      {
        url: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?q=80&w=1200&auto=format&fit=crop',
        caption: 'Suasana Koridor Misterius Penuh Suasana Petualangan Fiksi Ilmiah',
      },
    ],
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    videoLabel: 'Teaser Video Konsep 80s Hawkins',
    wardrobeGuide: 'Puffer vest retro warna kontras, jaket denim kerah sherpa, kaus garis-garis vintage, celana corduroy cokelat, topi trucker retro, sepatu sneakers retro high-top.',
    location: 'Hutan pinus berkabut sore hari, koridor sekolah berpenerangan temaram lampu tabung merah, atau jalanan sepi beraspal dengan sepeda antik.',
  },
  {
    id: 'concept-jungle-narnia-jumanji',
    title: 'Jungle Narnia & Jumanji Adventure',
    category: 'outdoor',
    categoryLabel: 'Cinematic Outdoor',
    tagline: 'Ekspedisi belantara fantasi nan rimbun dengan pakaian safari, kompas tua, dan peta petualangan.',
    description: 'Menjelajahi dunia fantasi hutan rimbun layaknya petualangan Narnia dan Jumanji. Mengandalkan kehijauan hutan pinus lebat, tanaman pakis raksasa, properti lentera minyak, kompas kuno, serta busana safari khaki yang memberi kesan eksplorasi tangguh dan penuh keajaiban.',
    badgeText: 'Eksplorasi Rimba',
    colorPalette: [
      { hex: '#2D6A4F', name: 'Deep Forest Canopy' },
      { hex: '#52B788', name: 'Fern Green' },
      { hex: '#B7B7A4', name: 'Safari Khaki Stone' },
      { hex: '#6B705C', name: 'Adventure Moss' },
    ],
    photos: [
      {
        url: 'https://images.unsplash.com/photo-1448375240586-882707db888b?q=80&w=1200&auto=format&fit=crop',
        caption: 'Ekspedisi Bersama di Bawah Kanopi Hutan Rimba yang Teduh',
      },
      {
        url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=1200&auto=format&fit=crop',
        caption: 'Eksplorasi Alam Terbuka dengan Pakaian Safari dan Lentera Klasik',
      },
    ],
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    videoLabel: 'Video Ekspedisi Rimba Angkatan',
    wardrobeGuide: 'Kemeja safari berkancing banyak warna khaki/olive, celana kargo outdoor tahan cuaca, bandana leher bermotif petualang, topi rimba fedora kanvas, sepatu bot hiking.',
    location: 'Hutan lindung rimbun, kebun botani dengan tanaman tropis eksotis, area air terjun alami, atau lembah perbukitan berkabut.',
  },
  {
    id: 'concept-y2k-cyber-millennium',
    title: 'Y2K Cyber Millennium',
    category: 'creative',
    categoryLabel: 'Creative Pop',
    tagline: 'Ledakan tren tahun 2000-an dengan kilau metalik perak, kacamata oval futuristik, dan grafis digital.',
    description: 'Membawa kembali gelombang estetika era pergantian milenium tahun 2000 (Y2K). Dominasi kain perak mengkilap, aksesoris akrilik transparan, kacamata berlensa melengkung futuristik, baby tee grafis, dan warna ungu-pink merepresentasikan ekspresi generasi muda yang berani dan percaya diri.',
    badgeText: 'Futuristik Y2K',
    colorPalette: [
      { hex: '#E0AAFF', name: 'Cyber Lilac' },
      { hex: '#7B2CBF', name: 'Digital Violet' },
      { hex: '#C77DFF', name: 'Holographic Pink' },
      { hex: '#CED4DA', name: 'Metallic Silver Chrome' },
    ],
    photos: [
      {
        url: 'https://images.unsplash.com/photo-1509967419530-da38b4704bc6?q=80&w=1200&auto=format&fit=crop',
        caption: 'Estetika Khas Y2K dengan Nuansa Futuristik Perak dan Lilac',
      },
      {
        url: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?q=80&w=1200&auto=format&fit=crop',
        caption: 'Detail Aksesoris Metalik Mengkilap dan Kacamata Futuristik',
      },
    ],
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    videoLabel: 'Teaser Video Cyber Y2K Millennium',
    wardrobeGuide: 'Jaket parasut metalik perak, celana parachute pants berkilau, kacamata hitam frame oval tebal, baby tee bertulisan grafis gliter, sepatu platform sneakers.',
    location: 'Studio dengan reflektor perak milar, koridor berdinding kaca modern, atau ruangan berpendar lampu LED spektrum ungu-biru.',
  },
  {
    id: 'concept-american-high-school',
    title: 'American High School Varsity',
    category: 'editorial',
    categoryLabel: 'Editorial Studio',
    tagline: 'Semangat masa sekolah ala kampus Amerika dengan jaket letterman varsity dan lorong loker besi.',
    description: 'Menghadirkan nostalgia masa SMA klasik layaknya film remaja Amerika. Menggunakan jaket varsity berhuruf inisial angkatan berbahan wol tebal dan lengan kulit, dipadu tumpukan buku tebal, skateboard, helm bisbol, dan barisan loker sekolah untuk menciptakan atmosfer hangat dan penuh gaya.',
    badgeText: 'Ikonik Kampus',
    colorPalette: [
      { hex: '#1D3557', name: 'Varsity Navy' },
      { hex: '#E63946', name: 'Collegiate Crimson' },
      { hex: '#FFB703', name: 'Mustard Gold' },
      { hex: '#F1FAEE', name: 'Chalk Off-White' },
    ],
    photos: [
      {
        url: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=1200&auto=format&fit=crop',
        caption: 'Pose Angkatan dengan Jaket Varsity Letterman dan Gaya Preppy',
      },
      {
        url: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?q=80&w=1200&auto=format&fit=crop',
        caption: 'Keakraban Siswa di Lorong Sekolah Bernuansa Cerita Kampus',
      },
    ],
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    videoLabel: 'Teaser Video American High School',
    wardrobeGuide: 'Jaket letterman varsity baseball bordir inisial sekolah, kemeja polo rajut, celana chino lurus, rok lipit tenis preppy, topi bisbol fitted cap, sepatu sneakers retro kanvas.',
    location: 'Lorong loker sekolah, lapangan bisbol atau tribun kayu kampus, kafetaria sekolah bernuansa diner, atau studio berlatar dinding loker besi.',
  },
  {
    id: 'concept-arctic-monkeys-indie-rock',
    title: 'Arctic Monkeys Indie Rock Band',
    category: 'creative',
    categoryLabel: 'Creative Pop',
    tagline: 'Gaya panggung band indie rock Inggris dengan jaket kulit hitam, gitar elektrik, dan pendar lampu panggung.',
    description: 'Terinspirasi oleh karisma panggung musisi rock indie Britpop legendaris. Menampilkan jaket kulit biker hitam, instrumen gitar elektrik, mikrofon vintage krom, serta latar panggung remang berpendar lampu sorot tungsten yang memberikan pesona keren dan elegan.',
    badgeText: 'Rock Indie Karismatik',
    colorPalette: [
      { hex: '#0D0D0D', name: 'Midnight Leather' },
      { hex: '#2B2B2B', name: 'Amplifier Charcoal' },
      { hex: '#C9A227', name: 'Tungsten Stage Gold' },
      { hex: '#EAEAEA', name: 'Smoky Spotlight White' },
    ],
    photos: [
      {
        url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=1200&auto=format&fit=crop',
        caption: 'Pose Keren Angkatan Bergaya Personel Band Rock Indie Panggung',
      },
      {
        url: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=1200&auto=format&fit=crop',
        caption: 'Properti Gitar Elektrik dan Pencahayaan Panggung Musik Eksklusif',
      },
    ],
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    videoLabel: 'Teaser Video Musik Rock Indie Angkatan',
    wardrobeGuide: 'Jaket kulit biker hitam atau blazer wol slim-fit, kaus oblong putih polos berpotongan leher rendah, celana jins skinny/straight gelap, kacamata aviator, sepatu boots chelsea kulit.',
    location: 'Studio musik peredam suara bertekstur, panggung konser aula sekolah berlampu sorot, bar kafe bernuansa vinyl underground, atau rooftop malam perkotaan.',
  },
  {
    id: 'concept-monokrom-editorial-studio',
    title: 'Monokrom High-Contrast Studio',
    category: 'editorial',
    categoryLabel: 'Editorial Studio',
    tagline: 'Ketegasan hitam dan putih murni dengan pencahayaan studio directional yang tajam dan elegan.',
    description: 'Puncak ekspresi visual minimalis tingkat tinggi. Menghilangkan distraksi warna untuk memusatkan perhatian pada garis wajah, tatapan mata, tekstur pakaian, dan siluet tubuh. Dihasilkan melalui tata cahaya strobo terarah dan penataan bayangan dramatis berkelas majalah fesyen.',
    badgeText: 'Minimalis Mewah',
    colorPalette: [
      { hex: '#000000', name: 'Absolute Black' },
      { hex: '#333333', name: 'Deep Charcoal' },
      { hex: '#CCCCCC', name: 'Soft Light Grey' },
      { hex: '#FFFFFF', name: 'Crisp Paper White' },
    ],
    photos: [
      {
        url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=1200&auto=format&fit=crop',
        caption: 'Kontras Hitam Putih Kuat Menegaskan Struktur Karakter Wajah Siswa',
      },
      {
        url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1200&auto=format&fit=crop',
        caption: 'Pose Editorial Tegas Tanpa Distraksi Warna dengan Lighting Studio Presisi',
      },
    ],
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    videoLabel: 'Teaser Video Monokrom Hitam Putih',
    wardrobeGuide: 'Pilihan busana monokrom serba hitam atau serba putih: kemeja katun berkerah kaku, turtle neck hitam pekat, celana bahan terstruktur rapi, sepatu pantofel berkilau.',
    location: 'Studio foto bertata lampu directional tajam (beauty dish atau snoot grid) dengan latar belakang backdrop hitam pekat atau putih mulus.',
  },
  {
    id: 'concept-old-money-classic',
    title: 'Old Money Classic Elegance',
    category: 'editorial',
    categoryLabel: 'Editorial Studio',
    tagline: 'Kemewahan bersahaja yang tenang (quiet luxury) dengan palet krem, navy, dan bahan rajut berkelas.',
    description: 'Mengadaptasi estetika Old Money yang mencerminkan keanggunan abadi tanpa logo mencolok. Mengandalkan perpaduan sweater rajut yang disampirkan di pundak, kemeja berkerah rapi, celana bahan bermotif houndstooth lembut, dan suasana klub tenis atau perpustakaan privat yang eksklusif.',
    badgeText: 'Quiet Luxury',
    colorPalette: [
      { hex: '#1D2D44', name: 'Estate Navy' },
      { hex: '#748CAB', name: 'Heritage Slate' },
      { hex: '#F0EBD8', name: 'Ivory Cashmere' },
      { hex: '#0D1321', name: 'Midnight Aristocrat' },
    ],
    photos: [
      {
        url: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1200&auto=format&fit=crop',
        caption: 'Keanggunan Busana Tenang Old Money dengan Rajut Lembut dan Kemeja Rapi',
      },
      {
        url: 'https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?q=80&w=1200&auto=format&fit=crop',
        caption: 'Komposisi Tenang Berkelas dengan Nuansa Perpustakaan dan Klub Tenis',
      },
    ],
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    videoLabel: 'Teaser Video Old Money Aesthetic',
    wardrobeGuide: 'Kemeja oxford lengan panjang biru muda atau putih, sweater rajut leher V warna krem atau hijau botol disampirkan, celana bahan tailored fit warna beige/khaki, sabuk kulit ramping, sepatu loafers kulit suede.',
    location: 'Klub olahraga tenis berarsitektur kolonial, lapangan golf berumput rapi, ruang tamu perpustakaan dengan perapian kayu, atau lobi hotel klasik.',
  },
  {
    id: 'concept-rainbow-colorful-pop',
    title: 'Rainbow Pop Colorful Vibes',
    category: 'creative',
    categoryLabel: 'Creative Pop',
    tagline: 'Pesta warna ceria berenergi penuh dengan properti balon raksasa dan instalasi pelangi riang.',
    description: 'Diciptakan untuk memancarkan kegembiraan murni siswa sekolah dasar dan taman kanak-kanak. Menggabungkan balutan warna-warni spektrum pelangi, balon warna pastel raksasa, kacamata mainan unik, dan confetti pesta yang menjadikan setiap lembar foto penuh dengan tawa dan keceriaan.',
    badgeText: 'Penuh Warna & Ceria',
    colorPalette: [
      { hex: '#FF5964', name: 'Candy Coral Red' },
      { hex: '#FFB30F', name: 'Sunshine Yellow' },
      { hex: '#35A7FF', name: 'Bubblegum Blue' },
      { hex: '#38B000', name: 'Lime Green Grass' },
    ],
    photos: [
      {
        url: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?q=80&w=1200&auto=format&fit=crop',
        caption: 'Keceriaan Dunia Anak Berwarna-warni dengan Balon dan Properti Ceria',
      },
      {
        url: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=1200&auto=format&fit=crop',
        caption: 'Ledakan Kegembiraan Penuh Warna Merayakan Masa Kelulusan Ceria',
      },
    ],
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    videoLabel: 'Video Ceria Rainbow Pop Angkatan',
    wardrobeGuide: 'Baju atasan berwarna cerah solid (kuning kenari, merah cerah, biru muda, hijau limau), celana pendek denim cerah, kaos kaki bermotif ceria warna-warni, sneakers kasual putih cerah.',
    location: 'Studio bertembok warna-warni cerah (color block), taman bermain anak terbuka, atau aula sekolah yang dihiasi instalasi balon pelangi.',
  },
  {
    id: 'concept-mamba-black-street',
    title: 'Mamba All-Black Street Silhouette',
    category: 'creative',
    categoryLabel: 'Creative Pop',
    tagline: 'Gaya jalanan serba hitam yang tegas, misterius, dan memancarkan rasa percaya diri mutlak.',
    description: 'Mengadaptasi tren populer busana serba hitam (Black Mamba). Menampilkan perpaduan ragam tekstur pakaian hitam: jaket kulit sintetis, denim washed gelap, katun matte, dan kacamata hitam tegas. Memberikan siluet angkatan yang solid, kompak, dan berwibawa.',
    badgeText: 'Tegas & Berkarakter',
    colorPalette: [
      { hex: '#0A0A0A', name: 'Matte Onyx' },
      { hex: '#1F1F1F', name: 'Shadow Leather' },
      { hex: '#3A3A3A', name: 'Faded Black Denim' },
      { hex: '#FD5392', name: 'Satukelas Pink Pop' },
    ],
    photos: [
      {
        url: 'https://images.unsplash.com/photo-1509967419530-da38b4704bc6?q=80&w=1200&auto=format&fit=crop',
        caption: 'Gaya Kompak All-Black Mamba dengan Sentuhan Streetwear Percaya Diri',
      },
      {
        url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=1200&auto=format&fit=crop',
        caption: 'Siluet Tegas Berbusana Hitam Monokrom di Tengah Pencahayaan Dramatis',
      },
    ],
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    videoLabel: 'Teaser Video Konsep Mamba Street',
    wardrobeGuide: 'Atasan hitam serba solid (hoodie hitam, jaket denim hitam, blazer kasual hitam), celana panjang hitam pekat, sepatu boots atau sneakers serba hitam, kacamata hitam berbingkai tegas.',
    location: 'Gedung parkir beton terbuka, terowongan kota berpendar lampu oranye, studio bertata cahaya lampu latar (backlight) kuat, atau dinding semen ekspos.',
  },
  {
    id: 'concept-taman-garden-bloom',
    title: 'Taman Bunga & Nature Bloom',
    category: 'outdoor',
    categoryLabel: 'Cinematic Outdoor',
    tagline: 'Kehangatan sinar mentari pagi di antara rumpun bunga mekar dan dedaunan segar.',
    description: 'Menonjolkan keasrian taman bunga beraneka warna dengan pencahayaan alami matahari pagi yang lembut. Konsep ini memberikan kesan murni, manis, dan ramah yang sangat serasi bagi siswa sekolah dasar maupun angkatan yang menyukai ketenangan alam dan estetika floral organik.',
    badgeText: 'Asri & Menyejukkan',
    colorPalette: [
      { hex: '#4A7C59', name: 'Foliage Green' },
      { hex: '#F3C98B', name: 'Pollen Yellow' },
      { hex: '#DA627D', name: 'Blossom Petal Pink' },
      { hex: '#FAF0CA', name: 'Morning Light Ivory' },
    ],
    photos: [
      {
        url: 'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?q=80&w=1200&auto=format&fit=crop',
        caption: 'Pendar Cahaya Alami di Tengah Rumpun Bunga Mekar dan Taman Hijau',
      },
      {
        url: 'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?q=80&w=1200&auto=format&fit=crop',
        caption: 'Senyuman Hangat di Bawah Lindungan Pepohonan Rindang dan Semak Bunga',
      },
    ],
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    videoLabel: 'Video Momen Taman Bunga Asri',
    wardrobeGuide: 'Pakaian berwarna earth tone lembut atau pastel bunga (putih gading, peach, sage green, kuning mentega), kemeja katun ringan, gaun beraksen floral halus, topi bertepi lebar, flat shoes/sneakers kanvas putih.',
    location: 'Kebun bunga tematik, rumah kaca botani (greenhouse), taman terbuka hijau sekolah yang terawat, atau perbukitan berhawa sejuk.',
  },
];
