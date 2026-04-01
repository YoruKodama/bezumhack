'use client';
import { useEffect, useState, useRef } from 'react';
import type { Message } from '@/lib/store';

interface ChatData {
  delivered: Message[];
  pending: Message[];
}

function formatDelay(deliverAt: string): string {
  const ms = new Date(deliverAt).getTime() - Date.now();
  if (ms <= 0) return 'доставляется...';
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const h = Math.floor(m / 60);
  const d = Math.floor(h / 24);
  if (d > 0) return `${d}д ${h % 24}ч ${m % 60}мин`;
  if (h > 0) return `${h}ч ${m % 60}мин`;
  if (m > 0) return `${m}мин ${s % 60}сек`;
  return `${s}сек`;
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}

export default function ChatPage() {
  const [chatData, setChatData] = useState<ChatData>({ delivered: [], pending: [] });
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [projectId, setProjectId] = useState('p1');
  const [justSent, setJustSent] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  async function load() {
    const res = await fetch(`/api/chat?projectId=${projectId}`);
    const d = await res.json();
    setChatData(d);
  }

  useEffect(() => { load(); }, [projectId]);

  // Poll every 5 seconds to "deliver" pending messages
  useEffect(() => {
    const interval = setInterval(load, 5000);
    return () => clearInterval(interval);
  }, [projectId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatData.delivered]);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || sending) return;

    setSending(true);
    const content = input;
    setInput('');

    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectId, content, sender: 'client', senderName: 'Заказчик' }),
    });
    const data = await res.json();
    setJustSent(data.userMsg?.deliverAt);

    await load();
    setSending(false);
  }

  const senderColors: Record<string, string> = {
    client: 'var(--accent)',
    studio: 'var(--success)',
    ai: '#8b5cf6',
  };

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: '0 0 8px', fontSize: 22, fontWeight: 700, letterSpacing: '0.08em' }}>ЧАТ</h1>
        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 13 }}>
          Сообщения доставляются с задержкой от 1 минуты до 3 дней. MAXWELL AI-менеджер отвечает мгновенно (но тоже с задержкой).
        </p>
      </div>

      {/* Project selector */}
      <div style={{ marginBottom: 16, display: 'flex', gap: 8 }}>
        {['p1', 'p2', 'p3'].map(pid => (
          <button key={pid} className={`btn ${pid === projectId ? 'btn-accent' : ''}`} onClick={() => setProjectId(pid)} style={{ fontSize: 11 }}>
            Проект {pid.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Pending messages panel */}
      {chatData.pending.length > 0 && (
        <div style={{ marginBottom: 16, padding: '12px 20px', border: '1px solid var(--border)', background: 'var(--surface)' }}>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8, fontWeight: 700, letterSpacing: '0.08em' }}>
            ◇ В ОЧЕРЕДИ ДОСТАВКИ ({chatData.pending.length})
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {chatData.pending.map(msg => (
              <div key={msg.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                <span style={{ color: 'var(--text-muted)' }}>
                  <span style={{ color: senderColors[msg.sender] }}>{msg.senderName}</span>: &quot;{msg.content.substring(0, 50)}{msg.content.length > 50 ? '...' : ''}&quot;
                </span>
                <span style={{ color: 'var(--warning)', flexShrink: 0, marginLeft: 16 }}>
                  ⏳ через {formatDelay(msg.deliverAt)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Just sent notification */}
      {justSent && (
        <div className="slide-in" style={{ marginBottom: 16, padding: '12px 20px', border: '1px solid var(--warning)', background: '#1a1000', fontSize: 12 }}>
          <span style={{ color: 'var(--warning)' }}>
            ✓ Сообщение отправлено. Ожидаемая доставка: через {formatDelay(justSent)}.
            MAXWELL AI-менеджер уже &quot;готовит&quot; ответ.
          </span>
        </div>
      )}

      {/* Messages */}
      <div className="card" style={{ minHeight: 400, maxHeight: 500, overflowY: 'auto', padding: '16px', marginBottom: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {chatData.delivered.length === 0 ? (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
            Нет доставленных сообщений. Отправьте сообщение — оно появится здесь через некоторое время.
          </div>
        ) : (
          chatData.delivered.map(msg => (
            <div key={msg.id} className="slide-in" style={{
              display: 'flex',
              flexDirection: msg.sender === 'client' ? 'row-reverse' : 'row',
              gap: 12,
              alignItems: 'flex-start',
            }}>
              {/* Avatar */}
              <div style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                background: 'var(--surface2)',
                border: `1px solid ${senderColors[msg.sender]}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 11,
                fontWeight: 700,
                color: senderColors[msg.sender],
                flexShrink: 0,
              }}>
                {msg.senderName.charAt(0)}
              </div>
              {/* Message */}
              <div style={{ maxWidth: '70%' }}>
                <div style={{ fontSize: 11, color: senderColors[msg.sender], marginBottom: 4, fontWeight: 700 }}>
                  {msg.senderName}
                  {msg.sender === 'ai' && (
                    <span style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 400, marginLeft: 8 }}>
                      (шаблонный ответ, ничего не делает)
                    </span>
                  )}
                </div>
                <div style={{
                  padding: '10px 14px',
                  background: msg.sender === 'client' ? '#1a1500' : 'var(--surface2)',
                  border: `1px solid ${senderColors[msg.sender]}30`,
                  fontSize: 13,
                  lineHeight: 1.5,
                }}>
                  {msg.content}
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4, textAlign: msg.sender === 'client' ? 'right' : 'left' }}>
                  Отправлено {formatTime(msg.sentAt)} · Доставлено {formatTime(msg.deliverAt)}
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={sendMessage} style={{ display: 'flex', gap: 8 }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Введите сообщение... (доставка: 1 мин — 3 дня)"
          disabled={sending}
          style={{ flex: 1 }}
        />
        <button type="submit" className="btn btn-accent" disabled={sending || !input.trim()} style={{ flexShrink: 0 }}>
          {sending ? <span className="spin" style={{ display: 'inline-block' }}>◌</span> : 'Отправить'}
        </button>
      </form>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8 }}>
        MAXWELL AI-менеджер автоматически ответит шаблонной фразой (тоже с задержкой)
      </div>
    </div>
  );
}
