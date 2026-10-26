/** Browser-loaded assets may be root-relative or explicit HTTP(S), never executable or scheme-relative. */
export function isSafeArAssetUrl(value: string): boolean {
  if (!value || value.length > 4096 || /[\s\\\u0000-\u001f\u007f]/u.test(value)) return false;
  try {
    let decoded = value;
    for (let i = 0; i < 3; i++) {
      decoded = decodeURIComponent(decoded);
      if (/[\\\u0000-\u001f\u007f]/u.test(decoded) || decoded.startsWith('//')) return false;
    }
    if (value.startsWith('/')) return !value.startsWith('//');
    if (!/^https?:\/\//i.test(value)) return false;
    const url = new URL(value);
    return Boolean(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
}
