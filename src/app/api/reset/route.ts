import { NextResponse } from 'next/server';
import { store } from '@/lib/store';

export async function POST() {
  // Reset projects
  const now = new Date().toISOString();
  store.projects = [
    { id: 'p1', name: 'Редизайн главной страницы', client: 'IPS INC.', progress: 67, requestCount: 0, estimatedDays: 14, createdAt: now },
    { id: 'p2', name: 'Интеграция платёжной системы', client: 'IPS INC.', progress: 43, requestCount: 0, estimatedDays: 30, createdAt: now },
    { id: 'p3', name: 'Мобильное приложение v2.0', client: 'IPS INC.', progress: 89, requestCount: 0, estimatedDays: 7, createdAt: now },
  ];
  store.messages = [];
  store.approvals = [];
  store.formFields.clear();
  store.rootFieldIds = [];

  // Re-seed form fields
  const labels = ['Название проекта', 'Бюджет (руб.)', 'Срок сдачи'];
  for (let i = 0; i < 3; i++) {
    const id = `f_root_${i}`;
    store.formFields.set(id, {
      id,
      label: labels[i],
      type: 'text',
      value: '',
      depth: 0,
      parentId: null,
      childrenIds: [],
      spawned: false,
    });
    store.rootFieldIds.push(id);
  }

  return NextResponse.json({ ok: true });
}
