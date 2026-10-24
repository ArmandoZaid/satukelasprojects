const paths: Record<string, React.ReactNode> = {
  grid: <><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></>,
  school: <><path d="m3 9 9-6 9 6M5 9v12h14V9M9 21v-7h6v7M9 10h6"/></>,
  pipeline: <><rect x="3" y="4" width="5" height="16"/><rect x="10" y="4" width="5" height="10"/><rect x="17" y="4" width="5" height="13"/></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="1"/><path d="M3 10h18M8 2v5m8-5v5m-9 8 3 3 7-6"/></>,
  chart: <path d="M4 3v18h18M8 17v-5m5 5V8m5 9V4"/>,
  settings: <><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 8l8 8m0-8-8 8"/></>,
  plus: <path d="M12 4v16M4 12h16"/>, arrow: <path d="M4 12h16m-5-5 5 5-5 5"/>,
  menu: <path d="M3 6h18M3 12h18M3 18h18"/>, close: <path d="m6 6 12 12M18 6 6 18"/>,
  check: <path d="m5 12 5 5 10-10"/>, exit: <path d="M10 4H4v16h6m0-8h12m-5-5 5 5-5 5"/>,
};
export function Icon({ name }: { name: string }) { return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name] ?? paths.grid}</svg>; }
