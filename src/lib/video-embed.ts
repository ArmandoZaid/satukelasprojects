/**
 * Video embed parser for YouTube, Vimeo, direct HTML5 video, and external fallbacks.
 */

export interface VideoEmbedInfo {
  type: 'youtube' | 'vimeo' | 'html5' | 'external';
  embedUrl?: string;
  sourceUrl: string;
}

export function parseVideoEmbed(url: string | null | undefined): VideoEmbedInfo | null {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  // 1. YouTube
  // Matches: youtube.com/watch?v=ID, youtu.be/ID, youtube.com/embed/ID, youtube.com/shorts/ID
  const ytMatch = trimmed.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i);
  if (ytMatch && ytMatch[1]) {
    return {
      type: 'youtube',
      embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=0&rel=0`,
      sourceUrl: trimmed,
    };
  }

  // 2. Vimeo
  // Matches: vimeo.com/ID
  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/([^\/]*)\/videos\/|album\/(\d+)\/video\/|video\/|)(\d+)/i);
  if (vimeoMatch && vimeoMatch[3]) {
    return {
      type: 'vimeo',
      embedUrl: `https://player.vimeo.com/video/${vimeoMatch[3]}`,
      sourceUrl: trimmed,
    };
  }

  // 3. Direct HTML5 video (.mp4, .webm, .ogg)
  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(trimmed)) {
    return {
      type: 'html5',
      embedUrl: trimmed,
      sourceUrl: trimmed,
    };
  }

  // 4. Other/External fallback
  return {
    type: 'external',
    sourceUrl: trimmed,
  };
}
