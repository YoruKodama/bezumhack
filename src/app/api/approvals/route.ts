import { NextResponse } from 'next/server';
import { store } from '@/lib/store';

export async function GET() {
  return NextResponse.json(store.approvals);
}

export async function POST(req: Request) {
  const { approvalId, username } = await req.json();
  const updated = store.approveRequest(approvalId, username);
  if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(updated);
}
