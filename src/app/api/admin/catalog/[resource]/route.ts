import { NextRequest, NextResponse } from 'next/server';
import { getAdminIdentity } from '@/lib/auth';
import { readLocalContent, writeLocalContent } from '@/lib/local-content-store';
import { parsePartners, validPartnerInput } from '@/lib/partners';
import { parseConcepts, validConceptInput } from '@/lib/concepts';

export const dynamic = 'force-dynamic';
function isResource(resource: string): resource is 'partners' | 'concepts' { return ['partners', 'concepts'].includes(resource); }
type Context = { params: Promise<{ resource: string }> };
async function mutate(request: NextRequest, context: Context, method: 'POST' | 'PUT' | 'DELETE') {
  if (!(await getAdminIdentity())) return NextResponse.json({ error: 'Sesi admin tidak valid.' }, { status: 401 });
  const { resource } = await context.params;
  if (!isResource(resource)) return NextResponse.json({ error: 'Katalog tidak ditemukan.' }, { status: 404 });
  let input: unknown;
  try { input = await request.json(); } catch { return NextResponse.json({ error: 'Payload JSON tidak valid.' }, { status: 400 }); }
  if (method === 'DELETE') {
    if (!input || typeof input !== 'object' || !('id' in input) || typeof input.id !== 'string' || !input.id.trim()) return NextResponse.json({ error: 'ID tidak valid.' }, { status: 400 });
  } else if (resource === 'partners' ? !validPartnerInput([input]) : !validConceptInput(input)) {
    return NextResponse.json({ error: `Data ${resource === 'partners' ? 'mitra' : 'konsep'} tidak valid.` }, { status: 400 });
  }
  const item = method === 'DELETE' ? { id: (input as { id: string }).id.trim() }
    : (resource === 'partners' ? parsePartners([input])[0] : parseConcepts([input])[0]);
  const content = await readLocalContent<Record<string, unknown>>('homepage', {});
  const items = (resource === 'partners' ? parsePartners(content.partners) : parseConcepts(content.concepts)) as { id: string }[];
  const exists = items.some(({ id }) => id === item.id);
  if (method === 'POST' && exists) return NextResponse.json({ error: 'ID sudah digunakan.' }, { status: 409 });
  if (method !== 'POST' && !exists) return NextResponse.json({ error: 'Item tidak ditemukan.' }, { status: 404 });
  const updated = method === 'POST' ? [...items, item] : method === 'DELETE'
    ? items.filter(({ id }) => id !== item.id) : items.map((row) => row.id === item.id ? item : row);
  await writeLocalContent('homepage', { ...content, [resource]: updated });
  return NextResponse.json({ ok: true }, { status: method === 'POST' ? 201 : 200 });
}
export async function POST(request: NextRequest, context: Context) { return mutate(request, context, 'POST'); }
export async function PUT(request: NextRequest, context: Context) { return mutate(request, context, 'PUT'); }
export async function DELETE(request: NextRequest, context: Context) { return mutate(request, context, 'DELETE'); }
export async function GET(_request: NextRequest, context: Context) {
  if (!(await getAdminIdentity())) return NextResponse.json({ error: 'Sesi admin tidak valid.' }, { status: 401 });
  const { resource } = await context.params;
  if (!isResource(resource)) return NextResponse.json({ error: 'Katalog tidak ditemukan.' }, { status: 404 });
  const content = await readLocalContent<Record<string, unknown>>('homepage', {});
  const data = resource === 'partners' ? parsePartners(content.partners) : parseConcepts(content.concepts);
  return NextResponse.json(data, { headers: { 'Cache-Control': 'no-store' } });
}
