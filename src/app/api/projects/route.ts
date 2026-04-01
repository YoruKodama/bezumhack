import { NextResponse } from 'next/server';
import { store } from '@/lib/store';

export async function GET() {
  return NextResponse.json(store.projects);
}

export async function POST(req: Request) {
  const { projectId } = await req.json();
  const updated = store.submitProjectRequest(projectId);
  if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(updated);
}
