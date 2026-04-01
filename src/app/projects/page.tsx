'use client';
import { useEffect, useState } from 'react';
import type { Project } from '@/lib/store';

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [lastChange, setLastChange] = useState<{ id: string; delta: number } | null>(null);

  async function load() {
    const res = await fetch('/api/projects');
    setProjects(await res.json());
  }

  useEffect(() => { load(); }, []);

  async function submitRequest(projectId: string) {
    const before = projects.find(p => p.id === projectId)?.progress ?? 0;
    setSubmitting(projectId);
    await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectId }),
    });
    await load();
    const after = projects.find(p => p.id === projectId)?.progress ?? 0;
    setLastChange({ id: projectId, delta: after - before });
    setTimeout(() => setLastChange(null), 3000);
    setSubmitting(null);
  }

  const statusColors: Record<string, string> = {
    active: 'var(--success)',
    pending: 'var(--warning)',
    chaos: 'var(--danger)',
  };

  function getStatus(project: Project): string {
    if (project.progress < 0) return 'chaos';
    if (project.requestCount > 5) return 'pending';
    return 'active';
  }

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ margin: '0 0 8px', fontSize: 22, fontWeight: 700, letterSpacing: '0.08em' }}>ПРОЕКТЫ</h1>
        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 13 }}>
          Прогресс-бар идёт назад при каждом новом запросе от заказчика. Дедлайн пересчитывается экспоненциально.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {projects.map(project => {
          const status = getStatus(project);
          const isNegative = project.progress < 0;
          const estDate = new Date(Date.now() + project.estimatedDays * 86400000);
          const isChanging = lastChange?.id === project.id;

          return (
            <div key={project.id} className={`card ${isChanging ? 'flash-red' : ''}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
                    <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>{project.name}</h2>
                    <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', padding: '2px 8px', border: `1px solid ${statusColors[status]}`, color: statusColors[status] }}>
                      {status.toUpperCase()}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {project.client} · Запросов заказчика: <span style={{ color: project.requestCount > 5 ? 'var(--danger)' : 'var(--warning)' }}>{project.requestCount}</span>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 36, fontWeight: 700, color: isNegative ? 'var(--danger)' : 'var(--accent)', lineHeight: 1 }}>
                    {project.progress}%
                    {isChanging && lastChange && (
                      <span className="slide-in" style={{ fontSize: 14, color: 'var(--danger)', marginLeft: 8 }}>
                        ({lastChange.delta > 0 ? '+' : ''}{lastChange.delta}%)
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                    Дедлайн: {estDate.toLocaleDateString('ru-RU')}
                  </div>
                  {project.estimatedDays > 365 && (
                    <div style={{ fontSize: 11, color: 'var(--danger)', marginTop: 2 }}>⚠ Дедлайн перенесён на {Math.floor(project.estimatedDays / 365)} лет</div>
                  )}
                </div>
              </div>

              {/* Big progress bar */}
              <div style={{ marginBottom: 16, position: 'relative' }}>
                <div style={{ height: 24, background: 'var(--surface2)', border: '1px solid var(--border)', position: 'relative', overflow: 'hidden' }}>
                  {/* Normal fill */}
                  <div style={{
                    position: 'absolute',
                    top: 0, left: 0,
                    height: '100%',
                    width: `${Math.max(0, Math.min(100, project.progress))}%`,
                    background: isNegative ? 'var(--danger)' : `linear-gradient(90deg, var(--accent-dim), var(--accent))`,
                    transition: 'width 1s cubic-bezier(0.4, 0, 0.2, 1)',
                  }} />
                  {/* Label inside bar */}
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: 'var(--text)', letterSpacing: '0.08em' }}>
                    {isNegative ? `ОТРИЦАТЕЛЬНЫЙ ПРОГРЕСС (${project.progress}%)` : `${project.progress}% ВЫПОЛНЕНО`}
                  </div>
                </div>
                {isChanging && (
                  <div className="slide-in" style={{ fontSize: 12, color: 'var(--danger)', marginTop: 6 }}>
                    ▽ Прогресс снижен на {Math.abs(lastChange?.delta ?? 0)}% из-за нового запроса заказчика
                  </div>
                )}
              </div>

              {/* Timeline */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
                {[
                  { label: 'Запросов', value: project.requestCount, icon: '◈' },
                  { label: 'Дней до дедлайна', value: project.estimatedDays, icon: '⏳' },
                  { label: 'Согласований создано', value: project.requestCount, icon: '◎' },
                  { label: 'Сообщений в очереди', value: project.requestCount * 2, icon: '◇' },
                ].map(stat => (
                  <div key={stat.label} style={{ padding: '8px 12px', background: 'var(--surface2)', border: '1px solid var(--border)', textAlign: 'center' }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>{stat.icon}</div>
                    <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)', marginBottom: 2 }}>{stat.value}</div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{stat.label}</div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button
                  className="btn btn-danger"
                  disabled={submitting === project.id}
                  onClick={() => submitRequest(project.id)}
                >
                  {submitting === project.id
                    ? <><span className="spin" style={{ display: 'inline-block' }}>◌</span> Пересчёт прогресса...</>
                    : '+ Новый запрос заказчика'}
                </button>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  Прогресс: -{5}-{15}% · Дедлайн: ×{1.5}-{2.5}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
