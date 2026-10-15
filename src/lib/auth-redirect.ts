export function getSafeAdminRedirect(destination: string | null | undefined): string {
  if (!destination || !destination.startsWith('/admin')) return '/admin';
  if (destination.startsWith('//') || destination.startsWith('/admin/login')) return '/admin';
  return destination;
}

export function getSafeYearbookRedirect(destination: string | null | undefined): string {
  if (!destination || !destination.startsWith('/yearbooks')) return '/yearbooks';
  if (destination.startsWith('//') || destination.startsWith('/yearbooks/login')) return '/yearbooks';
  return destination;
}
