export type CategoryType = 'yearbook' | 'video-profile' | 'after-movie' | 'wisuda' | 'branding';

export interface SeoFields {
  seo_title?: string;
  seo_description?: string;
  seo_keywords?: string;
  seo_canonical_url?: string;
  seo_image?: string;
  seo_no_index?: boolean;
}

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
}
