'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { Project, ApprovalRequest } from '@/lib/store';

interface Stats {
  projects: Project[];
  approvals: ApprovalRequest[];
  pendingMessages: number;
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [flashProject, setFlashProject] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<string | null>(null);

  async function load() {
    const [projects, approvals, chat] = await Promise.all([
      fetch('/api/projects').then(r => r.json()),
      fetch('/api/approvals').then(r => r.json()),
      fetch('/api/chat?projectId=p1').then(r => r.json()),
    ]);
    setStats({ projects, approvals, pendingMessages: chat.pending?.length ?? 0 });
  }

  useEffect(() => { load(); }, []);

  async function submitRequest(projectId: string) {
    setSubmitting(projectId);
    await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectId }),
    });
    await load();
    setFlashProject(projectId);
    setTimeout(() => setFlashProject(null), 1500);
    setSubmitting(null);
  }

  if (!stats) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--text-muted)', fontSize: 13 }}>
        <span className="spin" style={{ display: 'inline-block', fontSize: 16 }}>◌</span>
        Инициализация платформы...
      </div>
    );
  }

  const pendingApprovals = stats.approvals.filter(a => a.status === 'pending').length;

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, marginBottom: 8 }}>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700, letterSpacing: '0.05em' }}>КЕЙС №02</h1>
          <span style={{ padding: '2px 12px', border: '1px solid var(--accent)', color: 'var(--accent)', fontSize: 11, fontWeight: 700, letterSpacing: '0.12em' }}>MEDIUM</span>
          <span style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.1em' }}>ACTIVE</span>
        </div>
        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 13, lineHeight: 1.6 }}>
          Платформа взаимодействия студии разработки и заказчиков · PLATFORM / FULLSTACK / UX
        </p>
      </div>

      {pendingApprovals > 0 && (
        <div className="slide-in" style={{ marginBottom: 16, padding: '12px 20px', border: '1px solid var(--warning)', background: '#1a1000', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12 }}>
          <span style={{ color: 'var(--warning)' }}>◎ ТРЕБУЕТСЯ СОГЛАСОВАНИЕ: {pendingApprovals} изменений ожидают подтверждения от 3 случайных пользователей платформы</span>
          <Link href="/approvals" style={{ color: 'var(--warning)', textDecoration: 'none', fontWeight: 700, letterSpacing: '0.08em', fontSize: 11 }}>ПЕРЕЙТИ →</Link>
        </div>
      )}

      {stats.pendingMessages > 0 && (
        <div className="slide-in" style={{ marginBottom: 24, padding: '12px 20px', border: '1px solid var(--border)', background: 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12 }}>
          <span style={{ color: 'var(--text-muted)' }}>◇ {stats.pendingMessages} сообщений ожидают доставки (случайная задержка: от 1 мин до 3 дней)</span>
          <Link href="/chat" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontWeight: 700, letterSpacing: '0.08em', fontSize: 11 }}>ОТКРЫТЬ →</Link>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 }}>
        {[
          { label: 'Активных проектов', value: stats.projects.length, color: 'var(--accent)' },
          { label: 'Ожидают согласования', value: pendingApprovals, color: pendingApprovals > 0 ? 'var(--warning)' : 'var(--text-muted)' },
          { label: 'Недоставленных сообщений', value: stats.pendingMessages, color: stats.pendingMessages > 0 ? 'var(--danger)' : 'var(--text-muted)' },
          { label: 'Средний прогресс', value: `${Math.round(stats.projects.reduce((s, p) => s + p.progress, 0) / stats.projects.length)}%`, color: 'var(--success)' },
        ].map(item => (
          <div key={item.label} className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 32, fontWeight: 700, color: item.color, marginBottom: 4 }}>{item.value}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>{item.label}</div>
          </div>
        ))}
      </div>

      <div style={{ marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h2 style={{ margin: 0, fontSize: 12, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Активные проекты</h2>
        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>* каждый новый запрос заказчика снижает прогресс и сдвигает дедлайн</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 32 }}>
        {stats.projects.map(project => {
          const isFlashing = flashProject === project.id;
          const isNegative = project.progress < 0;
          const estDate = new Date(Date.now() + project.estimatedDays * 86400000);

          return (
            <div key={project.id} className={`card ${isFlashing ? 'flash-red' : ''}`} style={{ transition: 'background 0.3s' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{project.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em' }}>
                    {project.client} · {project.requestCount} запросов заказчика
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 28, fontWeight: 700, color: isNegative ? 'var(--danger)' : isFlashing ? 'var(--danger)' : 'var(--accent)' }}>
                    {project.progress}%
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    Дедлайн: {estDate.toLocaleDateString('ru-RU')}
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: 16 }}>
                <div style={{ height: 8, background: 'var(--surface2)', border: '1px solid var(--border)' }}>
                  <div style={{
                    height: '100%',
                    width: `${Math.max(0, Math.min(100, project.progress))}%`,
                    background: isNegative ? 'var(--danger)' : 'var(--accent)',
                    transition: 'width 1s cubic-bezier(0.4, 0, 0.2, 1)',
                  }} />
                </div>
                {isNegative && (
                  <div style={{ fontSize: 11, color: 'var(--danger)', marginTop: 4 }}>▽ Прогресс ушёл в отрицательную зону</div>
                )}
                {isFlashing && !isNegative && (
                  <div className="slide-in" style={{ fontSize: 11, color: 'var(--danger)', marginTop: 4 }}>▽ Прогресс снизился из-за нового запроса</div>
                )}
              </div>

              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button className="btn btn-danger" disabled={submitting === project.id} onClick={() => submitRequest(project.id)} style={{ fontSize: 11 }}>
                  {submitting === project.id
                    ? <><span className="spin" style={{ display: 'inline-block' }}>◌</span> Обработка...</>
                    : '+ Новый запрос заказчика'}
                </button>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>→ прогресс снизится · дедлайн сдвинется · создастся согласование</span>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
        {[
          { href: '/form', icon: '◻', title: 'Форма заявки', desc: 'Каждое поле порождает ещё 2 обязательных поля (рекурсивно). Заполнить статистически невозможно.' },
          { href: '/approvals', icon: '◎', title: 'Согласования', desc: 'Любое изменение требует подтверждения 3 случайных пользователей платформы (даже чужих).' },
          { href: '/reports', icon: '▤', title: 'Отчёты', desc: 'Автоматически генерируется PDF на 50 страниц с графиками, которые ничего не значат.' },
        ].map(item => (
          <Link key={item.href} href={item.href} style={{ textDecoration: 'none' }}>
            <div className="card" style={{ cursor: 'pointer', transition: 'border-color 0.15s', height: '100%' }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--accent)')}
              onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}>
              <div style={{ fontSize: 24, marginBottom: 12 }}>{item.icon}</div>
              <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>{item.title}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>{item.desc}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
