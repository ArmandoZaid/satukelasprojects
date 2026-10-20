import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { PortfolioVideoPlayer } from './PortfolioVideoPlayer';

describe('PortfolioVideoPlayer component', () => {
  it('renders nothing if videoUrl is invalid or empty', () => {
    const markup = renderToStaticMarkup(<PortfolioVideoPlayer videoUrl="" title="Proyek Test" />);
    expect(markup).toBe('');
  });

  it('renders an accessible YouTube iframe with embed URL', () => {
    const markup = renderToStaticMarkup(
      <PortfolioVideoPlayer videoUrl="https://www.youtube.com/watch?v=dQw4w9WgXcQ" title="Buku Tahunan SMA" />
    );
    expect(markup).toContain('<iframe');
    expect(markup).toContain('src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=0&amp;rel=0"');
    expect(markup).toContain('title="Video teaser proyek Buku Tahunan SMA"');
    expect(markup.toLowerCase()).toContain('allowfullscreen');
  });

  it('renders a Vimeo iframe player correctly', () => {
    const markup = renderToStaticMarkup(
      <PortfolioVideoPlayer videoUrl="https://vimeo.com/76979871" title="Showreel Video" />
    );
    expect(markup).toContain('<iframe');
    expect(markup).toContain('src="https://player.vimeo.com/video/76979871"');
    expect(markup).toContain('title="Video teaser proyek Showreel Video"');
  });

  it('renders an HTML5 video tag for direct mp4 links', () => {
    const markup = renderToStaticMarkup(
      <PortfolioVideoPlayer videoUrl="https://example.com/showreel.mp4" title="Video Direct" />
    );
    expect(markup).toContain('<video');
    expect(markup).toContain('controls=""');
    expect(markup).toContain('src="https://example.com/showreel.mp4"');
  });

  it('renders external fallback card with button for non-embeddable links', () => {
    const markup = renderToStaticMarkup(
      <PortfolioVideoPlayer videoUrl="https://drive.google.com/file/d/xyz/view" title="Drive Video" />
    );
    expect(markup).not.toContain('<iframe');
    expect(markup).toContain('Showreel Video Proyek');
    expect(markup).toContain('Tonton Video di Tab Baru');
    expect(markup).toContain('href="https://drive.google.com/file/d/xyz/view"');
    expect(markup).toContain('target="_blank"');
  });
});
