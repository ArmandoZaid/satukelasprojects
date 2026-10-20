import { describe, it, expect } from 'vitest';
import { parseVideoEmbed } from './video-embed';

describe('video-embed parser', () => {
  it('returns null for empty or invalid inputs', () => {
    expect(parseVideoEmbed(undefined)).toBeNull();
    expect(parseVideoEmbed(null)).toBeNull();
    expect(parseVideoEmbed('')).toBeNull();
    expect(parseVideoEmbed('   ')).toBeNull();
  });

  it('correctly parses standard YouTube watch URLs', () => {
    const res = parseVideoEmbed('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    expect(res).toEqual({
      type: 'youtube',
      embedUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=0&rel=0',
      sourceUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    });
  });

  it('correctly parses short YouTube URLs (youtu.be)', () => {
    const res = parseVideoEmbed('https://youtu.be/dQw4w9WgXcQ');
    expect(res).toEqual({
      type: 'youtube',
      embedUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=0&rel=0',
      sourceUrl: 'https://youtu.be/dQw4w9WgXcQ',
    });
  });

  it('correctly parses YouTube shorts URLs', () => {
    const res = parseVideoEmbed('https://www.youtube.com/shorts/dQw4w9WgXcQ');
    expect(res).toEqual({
      type: 'youtube',
      embedUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=0&rel=0',
      sourceUrl: 'https://www.youtube.com/shorts/dQw4w9WgXcQ',
    });
  });

  it('correctly parses Vimeo video URLs', () => {
    const res = parseVideoEmbed('https://vimeo.com/76979871');
    expect(res).toEqual({
      type: 'vimeo',
      embedUrl: 'https://player.vimeo.com/video/76979871',
      sourceUrl: 'https://vimeo.com/76979871',
    });
  });

  it('correctly detects direct mp4 / webm video links', () => {
    const res = parseVideoEmbed('https://cdn.example.com/videos/showreel.mp4');
    expect(res).toEqual({
      type: 'html5',
      embedUrl: 'https://cdn.example.com/videos/showreel.mp4',
      sourceUrl: 'https://cdn.example.com/videos/showreel.mp4',
    });
  });

  it('marks unknown video platforms as external with sourceUrl', () => {
    const res = parseVideoEmbed('https://drive.google.com/file/d/12345/view');
    expect(res).toEqual({
      type: 'external',
      sourceUrl: 'https://drive.google.com/file/d/12345/view',
    });
  });
});
