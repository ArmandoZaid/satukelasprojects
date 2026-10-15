import type { DemoYearbook } from './yearbook-data';
import type { YearbookRecord } from '@/lib/yearbook-management';

interface YearbookCoverProps {
  yearbook: DemoYearbook | YearbookRecord;
  compact?: boolean;
}

export function YearbookCover({ yearbook, compact = false }: YearbookCoverProps) {
  return (
    <div
      className="relative isolate h-full w-full overflow-hidden border-2 border-black"
      style={{ backgroundColor: yearbook.accent, color: yearbook.ink }}
      aria-hidden="true"
    >
      <div
        className="absolute inset-y-0 right-[14%] w-[24%] border-x-2 border-black"
        style={{ backgroundColor: yearbook.secondary }}
      />
      <div className="absolute -right-[7%] top-[13%] size-[45%] rounded-full border-2 border-black bg-white" />
      <div
        className="absolute bottom-[10%] left-[8%] h-[18%] w-[50%] border-2 border-black"
        style={{ backgroundColor: yearbook.paper }}
      />

      <div className={`relative z-10 flex h-full flex-col ${compact ? 'p-4 sm:p-5' : 'p-7 sm:p-9'}`}>
        <div className="flex items-start justify-between gap-3 border-b-2 border-black pb-3 text-[10px] font-black uppercase tracking-[0.16em] sm:text-xs">
          <span>{yearbook.cohort}</span>
          <span>{yearbook.year}</span>
        </div>
        <div className="my-auto max-w-[76%]">
          <p className="mb-2 text-[10px] font-black uppercase tracking-[0.16em] sm:text-xs">Yearbook / Digital preview</p>
          <p className={`${compact ? 'text-3xl sm:text-4xl' : 'text-5xl sm:text-6xl'} font-black leading-[0.84] tracking-[-0.07em]`}>
            {yearbook.title}
          </p>
        </div>
        <div className="relative z-10 flex items-end justify-between gap-3 border-t-2 border-black pt-3 text-[10px] font-bold sm:text-xs">
          <span className="max-w-[65%]">{yearbook.schoolName}</span>
          <span>SKP—{yearbook.id.slice(-2)}</span>
        </div>
      </div>
    </div>
  );
}
