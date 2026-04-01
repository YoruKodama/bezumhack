import { NextResponse } from 'next/server';
import { store } from '@/lib/store';

export async function GET() {
  const { fields, rootIds } = store.getAllFormFields();
  return NextResponse.json({ fields, rootIds, total: store.getTotalFieldCount() });
}

export async function POST(req: Request) {
  const { fieldId } = await req.json();
  const spawned = store.spawnFormFields(fieldId);
  const { fields, rootIds } = store.getAllFormFields();
  return NextResponse.json({ spawned, fields, rootIds, total: store.getTotalFieldCount() });
}
