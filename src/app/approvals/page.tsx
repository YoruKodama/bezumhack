'use client';
import { useEffect, useState } from 'react';
import type { ApprovalRequest } from '@/lib/store';

function formatTimeLeft(expiresAt: string): string {
  const ms = new Date(expiresAt).getTime() - Date.now();
  if (ms <= 0) return 'истекло';
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  return m > 0 ? `${m}мин ${s % 60}сек` : `${s}сек`;
}

function getInitials(name: string): string {
  return name.split('_').map(p => p[0].toUpperCase()).join('');
}

export default function ApprovalsPage() {
  const [approvals, setApprovals] = useState<ApprovalRequest[]>([]);
  const [approving, setApproving] = useState<string | null>(null);
  const [myName] = useState(() => `user_${Math.floor(Math.random() * 9000 + 1000)}`);
  const [tick, setTick] = useState(0);

  async function load() {
    const res = await fetch('/api/approvals');
    setApprovals(await res.json());
  }

  useEffect(() => { load(); }, []);

  // Update timers every second
  useEffect(() => {
    const interval = setInterval(() => {
      setTick(t => t + 1);
      // Also reload to pick up expired/reset approvals
      if (tick % 5 === 0) load();
    }, 1000);
    return () => clearInterval(interval);
  }, [tick]);

  async function approve(approvalId: string, asUser: string) {
    setApproving(approvalId);
    await fetch('/api/approvals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ approvalId, username: asUser }),
    });
    await load();
    setApproving(null);
  }

  const pending = approvals.filter(a => a.status === 'pending');
  const approved = approvals.filter(a => a.status === 'approved');

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ margin: '0 0 8px', fontSize: 22, fontWeight: 700, letterSpacing: '0.08em' }}>СОГЛАСОВАНИЯ</h1>
        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 13 }}>
          Любое изменение в системе требует подтверждения от 3 случайных пользователей платформы.
          Одобрения истекают через 5 минут — тогда выбираются новые случайные согласующие.
        </p>
      </div>

      <div style={{ padding: '12px 20px', border: '1px solid var(--border)', background: 'var(--surface)', marginBottom: 24, fontSize: 12 }}>
        <span style={{ color: 'var(--text-muted)' }}>Вы авторизованы как: </span>
        <span style={{ color: 'var(--accent)', fontWeight: 700 }}>{myName}</span>
        <span style={{ color: 'var(--text-muted)' }}> (вы можете быть случайно назначены согласующим на чужие проекты)</span>
      </div>

      {pending.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 13 }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>◎</div>
          Нет активных запросов на согласование.<br />
          Создайте новый запрос заказчика на главной странице.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 32 }}>
          {pending.map(approval => {
            const timeLeft = formatTimeLeft(approval.expiresAt);
            const isExpiring = new Date(approval.expiresAt).getTime() - Date.now() < 60000;
            const progressPct = (approval.approved.length / 3) * 100;

            return (
              <div key={approval.id} className="card slide-in" style={{ borderColor: isExpiring ? 'var(--danger)' : 'var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{approval.description}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      Проект: {approval.projectId.toUpperCase()} · Создано: {new Date(approval.createdAt).toLocaleTimeString('ru-RU')}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: 16 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: isExpiring ? 'var(--danger)' : 'var(--warning)' }}>
                      ⏳ {timeLeft}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>до истечения</div>
                  </div>
                </div>

                {/* Progress */}
                <div style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>
                    <span>Прогресс согласования</span>
                    <span>{approval.approved.length} из 3 одобрений</span>
                  </div>
                  <div style={{ height: 6, background: 'var(--surface2)', border: '1px solid var(--border)' }}>
                    <div style={{
                      height: '100%',
                      width: `${progressPct}%`,
                      background: progressPct >= 100 ? 'var(--success)' : 'var(--accent)',
                      transition: 'width 0.5s',
                    }} />
                  </div>
                </div>

                {/* Approvers */}
                <div style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                    Случайно назначенные согласующие:
                  </div>
                  <div style={{ display: 'flex', gap: 12 }}>
                    {approval.approvers.map(approver => {
                      const hasApproved = approval.approved.includes(approver);
                      return (
                        <button
                          key={approver}
                          onClick={() => !hasApproved && approve(approval.id, approver)}
                          disabled={hasApproved || approving === approval.id}
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: 6,
                            padding: '10px 16px',
                            background: hasApproved ? '#001a00' : 'var(--surface2)',
                            border: `1px solid ${hasApproved ? 'var(--success)' : 'var(--border)'}`,
                            cursor: hasApproved ? 'not-allowed' : 'pointer',
                            transition: 'all 0.15s',
                            fontFamily: 'inherit',
                          }}
                          onMouseEnter={e => !hasApproved && ((e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--accent)')}
                          onMouseLeave={e => !hasApproved && ((e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border)')}
                        >
                          <div style={{
                            width: 36,
                            height: 36,
                            borderRadius: '50%',
                            background: hasApproved ? '#003300' : 'var(--surface)',
                            border: `2px solid ${hasApproved ? 'var(--success)' : 'var(--border)'}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 12,
                            fontWeight: 700,
                            color: hasApproved ? 'var(--success)' : 'var(--text-muted)',
                          }}>
                            {hasApproved ? '✓' : getInitials(approver)}
                          </div>
                          <div style={{ fontSize: 11, color: hasApproved ? 'var(--success)' : 'var(--text-muted)' }}>
                            @{approver}
                          </div>
                          <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                            {hasApproved ? 'Одобрено' : 'Нажмите'}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div style={{ fontSize: 11, color: 'var(--text-muted)', padding: '8px 12px', background: 'var(--surface2)', border: '1px solid var(--border)' }}>
                  ℹ Эти пользователи выбраны случайно и не знакомы с вашим проектом. При истечении срока будут выбраны новые случайные согласующие.
                </div>
              </div>
            );
          })}
        </div>
      )}

      {approved.length > 0 && (
        <>
          <h2 style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.12em', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 12 }}>
            Согласованные изменения
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {approved.map(a => (
              <div key={a.id} style={{ padding: '10px 16px', border: '1px solid var(--success)', background: '#001a00', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12 }}>
                <span style={{ color: 'var(--success)' }}>✓ {a.description}</span>
                <span style={{ color: 'var(--text-muted)' }}>Согласовано {a.approved.join(', ')}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
