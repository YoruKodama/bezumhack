import { NextResponse } from 'next/server';
import { store } from '@/lib/store';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const projectId = searchParams.get('projectId') ?? 'p1';

  return NextResponse.json({
    delivered: store.getDeliveredMessages(projectId),
    pending: store.getPendingMessages(projectId),
  });
}

export async function POST(req: Request) {
  const { projectId, content, sender, senderName } = await req.json();
  const result = store.sendMessage(projectId, content, sender ?? 'client', senderName ?? 'Заказчик');
  return NextResponse.json(result);
}
