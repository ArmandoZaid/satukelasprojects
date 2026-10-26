import { arApiError } from '@/lib/ar-api-response';
import { NextResponse } from 'next/server';
import { getActiveArTargets } from '@/lib/ar-management';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const targets = await getActiveArTargets();
    return NextResponse.json(
      {
        trackers: targets,
        targets: targets,
        meta: {
          count: targets.length,
          generated_at: new Date().toISOString(),
        },
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store, max-age=0',
        },
      }
    );
  } catch (err: unknown) {
    return arApiError(err);
  }
}
