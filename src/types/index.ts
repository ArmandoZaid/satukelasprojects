export type StandardCategoryType = 'yearbook' | 'video-profile' | 'after-movie' | 'wisuda' | 'branding';
export type CategoryType = StandardCategoryType | (string & {});

export interface PortfolioCategory {
  id: string;
  label: string;
  description?: string;
  is_default?: boolean;
}

export interface ConceptCategory {
  id: string;
  label: string;
  description?: string;
  is_default?: boolean;
}

export interface SeoFields {
  seo_title?: string;
  seo_description?: string;
  seo_keywords?: string;
  seo_canonical_url?: string;
  seo_image?: string;
  seo_no_index?: boolean;
}

export type StaticSeoPageKey =
  | 'about'
  | 'contact'
  | 'services'
  | 'portfolio'
  | 'articles'
  | 'ar-demo';

export type PageSeoMap = Record<StaticSeoPageKey, SeoFields>;

export interface PortfolioItem extends SeoFields {
  id: string;
  title: string;
  slug: string;
  school_name: string;
  category: CategoryType;
  year: number;
  description: string;
  cover_image: string;
  gallery_images: string[];
  video_url?: string;
  has_ar: boolean;
  featured: boolean;
  /** Disembunyikan dari situs publik tanpa dihapus. `undefined` (data lama) = tampil. */
  is_hidden?: boolean;
  client_feedback?: string;
  created_at: string;
}

export interface ServiceItem extends SeoFields {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  icon_name: string;
  features: string[];
  badge?: string;
  image_url: string;
  starting_price?: number;
  featured?: boolean;
}

export interface Lead {
  id: string;
  name: string;
  school_name: string;
  role: string;
  whatsapp: string;
  email?: string;
  service_interest: string;
  estimated_graduates?: number;
  budget_range?: string;
  notes: string;
  status: 'new' | 'contacted' | 'negotiation' | 'closed';
  created_at: string;
}

export interface Testimonial {
  id: string;
  author: string;
  role: string;
  school: string;
  avatar: string;
  rating: number;
  quote: string;
  year: number;
}

export interface Article extends SeoFields {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  cover_image: string;
  status: 'draft' | 'published';
  published_at?: string;
  created_at: string;
  updated_at: string;
}

export interface LogoAsset {
  id: string;
  name: string;
  image_url: string;
  type: 'primary' | 'secondary' | 'symbol' | 'monochrome';
  is_active: boolean;
  alt_text: string;
  notes?: string;
  width?: number;
  height?: number;
  created_at: string;
  updated_at: string;
}

export interface SiteSettings extends SeoFields {
  site_name: string;
  tagline: string;
  description: string;
  whatsapp_number: string;
  whatsapp_display: string;
  instagram_handle: string;
  instagram_url: string;
  tiktok_handle: string;
  tiktok_url: string;
  threads_handle: string;
  threads_url: string;
  email: string;
  address: string;
  city: string;
  hero_headline: string;
  hero_subheadline: string;
  ar_feature_active: boolean;
  logo_url?: string;
  logo_alt?: string;
  logo_height?: number;
  logo_variant?: 'logo_only' | 'logo_and_text';
  favicon_url?: string;
}

export interface CrewProfileItem {
  id: 'photographer' | 'editor' | 'director';
  title: string;
  roleBadge: string;
  variant: 'photographer' | 'editor' | 'director';
  badgeColor: string;
  quote: string;
  points: string[];
}

export interface CtaTopicItem {
  id: 'biaya' | 'jadwal' | 'konsep';
  tag: string;
  bubble: string;
  buttonText: string;
  waMessage: string;
}

export interface PartnerItem {
  id: string;
  name: string;
  description: string;
  logo_url: string;
  website_url: string;
}

export interface HomePageContent extends SeoFields {
  partners: PartnerItem[];
  id?: string;
  hero_badge: string;
  hero_title: string;
  hero_title_highlight: string;
  hero_subtitle: string;
  hero_whatsapp_label: string;
  hero_portfolio_label: string;
  hero_quote_badge: string;
  hero_quote_text: string;
  hero_book_image: string;
  hero_book_alt: string;
  hero_footer_note: string;
  hero_crew_profiles: CrewProfileItem[];

  /** Foto bagian "Catatan dari studio" di /about; kosong = foto bawaan. */
  about_image_url?: string;
  about_image_alt?: string;

  marquee_enabled: boolean;
  marquee_items: string[];

  ar_section_enabled: boolean;
  ar_badge: string;
  ar_title: string;
  ar_subtitle: string;
  ar_scan_image: string;
  ar_scan_image_alt: string;
  ar_card_badge: string;
  ar_card_text: string;
  ar_feature_1_title: string;
  ar_feature_1_desc: string;
  ar_feature_2_title: string;
  ar_feature_2_desc: string;
  ar_cta_label: string;

  services_badge: string;
  services_title: string;
  services_subtitle: string;

  portfolio_badge: string;
  portfolio_title: string;
  portfolio_cta_label: string;

  consultation_badge: string;
  consultation_title: string;
  consultation_subtitle: string;
  consultation_topics: CtaTopicItem[];
  consultation_form_label: string;
  consultation_status_label: string;

  updated_at?: string;
}

// ============================================================================
// AUGMENTED REALITY (WEBAR & 3D OVERLAYS)
// ============================================================================

export interface ArTracker {
  id: string;
  name: string;
  school_name?: string;
  description?: string;
  target_index: number;
  image_url: string;
  mind_file_url: string;
  aspect_ratio?: number;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

export type ArObjectType = 'video' | '3d_model' | 'interactive_mesh';

export interface ArObject3D {
  id: string;
  tracker_id: string;
  name: string;
  type: ArObjectType;
  asset_url: string;
  thumbnail_url?: string;
  scale: [number, number, number];
  position: [number, number, number];
  rotation: [number, number, number];
  auto_rotate?: boolean;
  rotation_speed?: number;
  has_audio?: boolean;
  audio_url?: string;
  loop?: boolean;
  is_active: boolean;
  description?: string;
  created_at: string;
  updated_at?: string;
}

export interface ArTargetWithPayload extends ArTracker {
  objects: ArObject3D[];
}


