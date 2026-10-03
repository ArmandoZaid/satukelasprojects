import type { SVGProps } from 'react';

type CharacterVariant = 'creator' | 'reader' | 'coordinator' | 'graduate';

type CharacterPersonProps = SVGProps<SVGSVGElement> & {
  variant?: CharacterVariant;
  title?: string;
};

const strokeProps = {
  fill: 'none',
  stroke: '#000000',
  strokeWidth: 4,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

export function CharacterPerson({
  variant = 'creator',
  title,
  className,
  ...props
}: CharacterPersonProps) {
  const accessibleProps = title
    ? { role: 'img' as const, 'aria-label': title }
    : { 'aria-hidden': true as const };

  return (
    <svg
      viewBox="0 0 360 280"
      className={className}
      focusable="false"
      {...accessibleProps}
      {...props}
    >
      <rect x="1" y="1" width="358" height="278" fill="#FFFFFF" stroke="#000000" strokeWidth="2" />
      <rect x="24" y="24" width="54" height="20" fill="#F6BF75" stroke="#000000" strokeWidth="2" />
      <circle cx="323" cy="38" r="14" fill="#FD5392" stroke="#000000" strokeWidth="2" />
      <path d="M305 68h36M323 50v36" {...strokeProps} strokeWidth={2} />

      {variant === 'creator' && <CreatorFigure />}
      {variant === 'reader' && <ReaderFigure />}
      {variant === 'coordinator' && <CoordinatorFigure />}
      {variant === 'graduate' && <GraduateFigure />}
    </svg>
  );
}

function Face({ cx, cy, hair = '#000000' }: { cx: number; cy: number; hair?: string }) {
  return (
    <>
      <circle cx={cx} cy={cy} r="38" fill="#FFFFFF" stroke="#000000" strokeWidth="4" />
      <path d={`M${cx - 36} ${cy - 5}c5-25 20-39 42-39 19 0 33 11 38 28-13-8-27-9-42-3-13 5-24 7-38 4Z`} fill={hair} stroke="#000000" strokeWidth="4" strokeLinejoin="round" />
      <circle cx={cx - 13} cy={cy + 4} r="3" fill="#000000" />
      <circle cx={cx + 13} cy={cy + 4} r="3" fill="#000000" />
      <path d={`M${cx - 10} ${cy + 20}c8 7 16 7 24 0`} {...strokeProps} strokeWidth={3} />
    </>
  );
}

function CreatorFigure() {
  return (
    <>
      <path d="M82 252c4-73 34-112 92-112s91 39 96 112" fill="#F6BF75" stroke="#000000" strokeWidth="4" strokeLinejoin="round" />
      <Face cx={174} cy={105} />
      <path d="M92 251c7-36 23-57 48-68M258 251c-8-36-24-57-49-68" {...strokeProps} />
      <rect x="128" y="181" width="94" height="60" rx="4" fill="#4150B1" stroke="#000000" strokeWidth="4" />
      <circle cx="175" cy="211" r="17" fill="#FFFFFF" stroke="#000000" strokeWidth="4" />
      <path d="M151 181l10-15h30l10 15M117 202l-25-20M232 202l30-17" {...strokeProps} />
      <rect x="28" y="176" width="42" height="58" fill="#FD5392" stroke="#000000" strokeWidth="3" />
      <path d="M38 190h22M38 202h15M38 215h19" {...strokeProps} strokeWidth={2} />
      <path d="M276 148h49v79h-49z" fill="#F6BF75" stroke="#000000" strokeWidth="3" />
      <path d="M286 162h29M286 174h20" {...strokeProps} strokeWidth={2} />
    </>
  );
}

function ReaderFigure() {
  return (
    <>
      <path d="M74 252c6-69 42-107 103-107 60 0 94 38 101 107" fill="#8766AC" stroke="#000000" strokeWidth="4" strokeLinejoin="round" />
      <Face cx={177} cy={107} />
      <path d="M92 251c12-38 34-62 65-70M263 251c-12-38-34-62-65-70" {...strokeProps} />
      <path d="M91 191c35-12 62-5 86 19v54c-26-18-55-21-86-9Z" fill="#FD5392" stroke="#000000" strokeWidth="4" strokeLinejoin="round" />
      <path d="M263 191c-35-12-62-5-86 19v54c26-18 55-21 86-9Z" fill="#F6BF75" stroke="#000000" strokeWidth="4" strokeLinejoin="round" />
      <path d="M177 210v54M109 213c18-2 34 2 49 12M245 213c-18-2-34 2-49 12" {...strokeProps} strokeWidth={2} />
      <rect x="25" y="78" width="44" height="70" fill="#FD5392" stroke="#000000" strokeWidth="3" />
      <path d="M36 92h22M36 105h16M36 132h22" {...strokeProps} strokeWidth={2} />
      <path d="M289 90l18-18 18 18-18 18Z" fill="#F6BF75" stroke="#000000" strokeWidth="3" />
    </>
  );
}

function CoordinatorFigure() {
  return (
    <>
      <path d="M84 252c6-71 39-110 96-110 58 0 91 39 97 110" fill="#F6BF75" stroke="#000000" strokeWidth="4" strokeLinejoin="round" />
      <Face cx={180} cy={103} hair="#8766AC" />
      <path d="M105 251c8-36 24-58 49-68M256 251c-8-36-24-58-49-68" {...strokeProps} />
      <rect x="137" y="173" width="88" height="100" rx="4" fill="#FFFFFF" stroke="#000000" strokeWidth="4" />
      <rect x="161" y="162" width="40" height="20" rx="4" fill="#FD5392" stroke="#000000" strokeWidth="3" />
      <path d="M153 201h56M153 220h38M153 239h48" {...strokeProps} strokeWidth={3} />
      <path d="M118 200l-39-26M241 201l41-27" {...strokeProps} />
      <circle cx="63" cy="164" r="19" fill="#FD5392" stroke="#000000" strokeWidth="3" />
      <path d="M54 164h18M63 155v18" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
      <path d="M286 127h42v63h-42z" fill="#8766AC" stroke="#000000" strokeWidth="3" />
      <path d="M296 140h22M296 153h16M296 176h22" {...strokeProps} strokeWidth={2} />
    </>
  );
}

function GraduateFigure() {
  return (
    <>
      <path d="M79 252c7-72 40-111 100-111s94 39 101 111" fill="#4150B1" stroke="#000000" strokeWidth="4" strokeLinejoin="round" />
      <Face cx={179} cy={111} />
      <path d="M102 251c9-37 25-60 51-69M257 251c-9-37-25-60-51-69" {...strokeProps} />
      <path d="M177 167l-25 29 27 25 28-25-26-29" fill="#FFFFFF" stroke="#000000" strokeWidth="4" strokeLinejoin="round" />
      <path d="M118 72l61-28 62 28-62 29Z" fill="#FD5392" stroke="#000000" strokeWidth="4" strokeLinejoin="round" />
      <path d="M132 79v22c25 19 68 19 94 0V79" fill="#FFFFFF" stroke="#000000" strokeWidth="4" strokeLinejoin="round" />
      <path d="M241 72v48" {...strokeProps} strokeWidth={3} />
      <circle cx="241" cy="125" r="7" fill="#F6BF75" stroke="#000000" strokeWidth="3" />
      <path d="M109 205l-37-29M249 205l37-29" {...strokeProps} />
      <path d="M33 139h42v42H33z" fill="#FD5392" stroke="#000000" strokeWidth="3" />
      <path d="M294 151h38v58h-38z" fill="#F6BF75" stroke="#000000" strokeWidth="3" />
      <path d="M303 165h20M303 178h14M303 196h20" {...strokeProps} strokeWidth={2} />
    </>
  );
}
