import { NextResponse } from 'next/server';
import { ArError } from './ar-management';

export async function readArJson(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    throw new ArError('Payload JSON tidak valid.', 400);
  }
}

export function arApiError(error: unknown) {
  return NextResponse.json(
    { error: error instanceof ArError ? error.message : 'Penyimpanan AR tidak tersedia.' },
    { status: error instanceof ArError ? error.status : 503 },
  );
}
