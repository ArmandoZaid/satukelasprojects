import type { DemoYearbook, YearbookPage } from './yearbook-data';
import type { YearbookRecord } from '@/lib/yearbook-management';

interface YearbookPageViewProps {
  page: YearbookPage;
  yearbook: DemoYearbook | YearbookRecord;
}

export function YearbookPageView({ page, yearbook }: YearbookPageViewProps) {
  const background = page.kind === 'back-cover' ? yearbook.secondary : page.accent || yearbook.paper;
  const textColor = page.kind === 'back-cover' ? '#FFFFFF' : yearbook.ink;

  return (
    <div className="h-full w-full bg-white">
      <article
        className="relative flex h-full w-full flex-col overflow-hidden p-7 sm:p-8"
        style={{ backgroundColor: background, color: textColor }}
        aria-label={`${page.kicker}: ${page.title.replace('\n', ' ')}`}
      >
        <PageRegistration page={page} pageCount={yearbook.pages.length} />
        <div className="relative z-10 flex h-full flex-col">
          <header className="flex items-start justify-between gap-4 border-b-2 border-current pb-3 text-[9px] font-black uppercase tracking-[0.18em]">
            <span>{page.kicker}</span>
            <span>{yearbook.edition}</span>
          </header>

          {page.layout === 'cover' && <CoverLayout page={page} yearbook={yearbook} />}
          {page.layout === 'statement' && <StatementLayout page={page} />}
          {page.layout === 'contents' && <ContentsLayout page={page} />}
          {page.layout === 'portrait-grid' && <PortraitGridLayout page={page} />}
          {page.layout === 'photo-grid' && <PhotoGridLayout page={page} />}
          {page.layout === 'quote' && <QuoteLayout page={page} />}
          {page.layout === 'credits' && <CreditsLayout page={page} />}

          <footer className="mt-auto flex items-end justify-between gap-4 border-t-2 border-current pt-3 text-[9px] font-black uppercase tracking-[0.16em]">
            <span>Satukelas Projects</span>
            <span>{page.number === 0 ? 'Cover' : page.number === yearbook.pages.length - 1 ? 'End' : String(page.number).padStart(2, '0')}</span>
          </footer>
        </div>
      </article>
    </div>
  );
}

function PageRegistration({ page, pageCount }: { page: YearbookPage; pageCount: number }) {
  return (
    <div className="pointer-events-none absolute inset-0 opacity-25" aria-hidden="true">
      <span className="absolute left-3 top-3 size-2 border-l border-t border-current" />
      <span className="absolute right-3 top-3 size-2 border-r border-t border-current" />
      <span className="absolute bottom-3 left-3 size-2 border-b border-l border-current" />
      <span className="absolute bottom-3 right-3 size-2 border-b border-r border-current" />
      <span className="absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-[7px] font-bold tracking-[0.22em]">{page.number + 1}/{pageCount}</span>
    </div>
  );
}

function CoverLayout({ page, yearbook }: { page: YearbookPage; yearbook: DemoYearbook }) {
  return (
    <div className="relative my-auto py-10">
      <div className="absolute -right-16 top-2 size-44 rounded-full border-2 border-current bg-white/35" aria-hidden="true" />
      <div className="absolute -left-7 bottom-4 h-20 w-44 border-2 border-current" style={{ backgroundColor: yearbook.paper }} aria-hidden="true" />
      <p className="relative z-10 max-w-[82%] whitespace-pre-line text-6xl font-black leading-[0.8] tracking-[-0.08em] sm:text-7xl">{page.title}</p>
      {page.body && <p className="relative z-10 mt-7 max-w-[70%] text-sm font-black uppercase tracking-[0.12em]">{page.body}</p>}
    </div>
  );
}

function StatementLayout({ page }: { page: YearbookPage }) {
  return (
    <div className="my-auto py-8">
      <p className="max-w-[94%] text-4xl font-black leading-[0.94] tracking-[-0.055em] sm:text-5xl">{page.title}</p>
      {page.body && <p className="mt-7 max-w-[84%] border-l-2 border-current pl-4 text-sm font-semibold leading-6">{page.body}</p>}
      <div className="mt-8 flex gap-2" aria-hidden="true">
        <span className="h-3 w-1/2 border-2 border-current bg-white/60" />
        <span className="h-3 w-1/4 border-2 border-current bg-black" />
      </div>
    </div>
  );
}

function ContentsLayout({ page }: { page: YearbookPage }) {
  return (
    <div className="py-8">
      <h2 className="text-5xl font-black tracking-[-0.06em]">{page.title}</h2>
      <ol className="mt-8 divide-y-2 divide-current border-y-2 border-current">
        {page.items?.map((item, index) => (
          <li key={item} className="flex items-center gap-4 py-4 text-sm font-black">
            <span className="flex size-7 shrink-0 items-center justify-center border-2 border-current bg-white text-[10px] text-black">{String(index + 1).padStart(2, '0')}</span>
            <span>{item}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function PortraitGridLayout({ page }: { page: YearbookPage }) {
  return (
    <div className="py-6">
      <h2 className="text-4xl font-black tracking-[-0.055em]">{page.title}</h2>
      {page.body && <p className="mt-2 text-xs font-semibold">{page.body}</p>}
      <div className="mt-5 grid grid-cols-2 gap-3">
        {page.items?.map((item, index) => (
          <div key={item} className="border-2 border-current bg-white p-2 text-black">
            <div className="relative aspect-[4/3] overflow-hidden border-2 border-black" style={{ backgroundColor: index % 3 === 0 ? '#FD5392' : index % 3 === 1 ? '#F6BF75' : '#8766AC' }}>
              <span className="absolute -bottom-8 left-1/2 size-20 -translate-x-1/2 rounded-full border-2 border-black bg-white" />
              <span className="absolute left-1/2 top-3 size-10 -translate-x-1/2 rounded-full border-2 border-black bg-black" />
            </div>
            <p className="mt-2 text-[10px] font-black uppercase tracking-[0.12em]">{item}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function PhotoGridLayout({ page }: { page: YearbookPage }) {
  return (
    <div className="py-6">
      <h2 className="max-w-[90%] text-4xl font-black leading-none tracking-[-0.055em]">{page.title}</h2>
      {page.body && <p className="mt-3 max-w-[80%] text-xs font-semibold leading-5">{page.body}</p>}
      <div className="mt-5 grid grid-cols-2 gap-3">
        {page.items?.map((item, index) => (
          <div key={item} className={`${index === 0 ? 'col-span-2 aspect-[2/1]' : 'aspect-square'} relative overflow-hidden border-2 border-current bg-white p-3 text-black`}>
            <span className="absolute inset-x-0 top-1/2 rotate-[-8deg] border-t-2 border-black" aria-hidden="true" />
            <span className="relative z-10 inline-block border-2 border-black bg-white px-2 py-1 text-[9px] font-black uppercase">{item}</span>
            <span className="absolute bottom-2 right-2 text-[8px] font-bold uppercase">Slot foto produksi</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function QuoteLayout({ page }: { page: YearbookPage }) {
  return (
    <div className="my-auto py-8">
      <span className="block text-8xl font-black leading-[0.5]" aria-hidden="true">“</span>
      <blockquote className="mt-6 text-4xl font-black leading-[0.98] tracking-[-0.05em]">{page.title}</blockquote>
      {(page.quote || page.body) && <p className="mt-7 border-t-2 border-current pt-4 text-xs font-bold uppercase tracking-[0.12em]">{page.quote || page.body}</p>}
    </div>
  );
}

function CreditsLayout({ page }: { page: YearbookPage }) {
  return (
    <div className="my-auto py-8">
      <p className="text-5xl font-black leading-[0.92] tracking-[-0.06em]">{page.title}</p>
      <ul className="mt-8 space-y-3 border-l-2 border-current pl-5 text-sm font-bold">
        {page.items?.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </div>
  );
}
