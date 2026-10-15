import { afterEach, describe, expect, it, vi } from 'vitest';
import { createClient } from '@supabase/supabase-js';
import { createAdminServiceClient, isServerSupabaseConfigured } from './server';

vi.mock('@supabase/supabase-js', () => ({ createClient: vi.fn(() => ({ from: vi.fn() })) }));
afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe('private server database client', () => {
  it.each(['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY'])('does not silently switch to local data with partial cloud configuration: %s', (name) => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', '');
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', '');
    vi.stubEnv(name, 'configured');

    expect(isServerSupabaseConfigured()).toBe(true);
  });

  it('never substitutes the anonymous key for a missing service role key', () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'anonymous-test-key');
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', '');

    expect(createAdminServiceClient()).toBeNull();
    expect(createClient).not.toHaveBeenCalled();
  });

  it('uses only the service role key with session persistence disabled', () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'service-test-key');

    expect(createAdminServiceClient()).not.toBeNull();
    expect(createClient).toHaveBeenCalledWith('https://example.supabase.co', 'service-test-key', {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  });
});
