'use client';
import { useEffect, useState, useCallback } from 'react';
import type { FormField } from '@/lib/store';

interface FormData {
  fields: FormField[];
  rootIds: string[];
  total: number;
}

export default function FormPage() {
  const [data, setData] = useState<FormData | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [spawning, setSpawning] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitBlocked, setSubmitBlocked] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch('/api/form');
    const d = await res.json();
    setData(d);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleFieldFilled(fieldId: string, value: string) {
    setValues(prev => ({ ...prev, [fieldId]: value }));

    if (value.length >= 3 && data) {
      const field = data.fields.find(f => f.id === fieldId);
      if (field && !field.spawned) {
        setSpawning(fieldId);
        const res = await fetch('/api/form', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fieldId }),
        });
        const updated = await res.json();
        setData(updated);
        setSpawning(null);
      }
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!data) return;

    // Check if all unspawned leaf fields are filled
    const emptyLeafs = data.fields.filter(f => f.childrenIds.length === 0 && !values[f.id]);
    if (emptyLeafs.length > 0) {
      setSubmitBlocked(true);
      setTimeout(() => setSubmitBlocked(false), 3000);
      return;
    }
    setSubmitted(true);
  }

  function renderField(fieldId: string, allFields: FormField[]): React.ReactNode {
    const field = allFields.find(f => f.id === fieldId);
    if (!field) return null;

    const hasChildren = field.childrenIds.length > 0;
    const isSpawning = spawning === fieldId;

    return (
      <div key={field.id} className="slide-in" style={{
        marginLeft: field.depth * 24,
        marginBottom: 8,
        paddingLeft: field.depth > 0 ? 12 : 0,
        borderLeft: field.depth > 0 ? '2px solid var(--border)' : 'none',
      }}>
        <div style={{ marginBottom: 4 }}>
          <label style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 12,
            color: field.depth === 0 ? 'var(--text)' : `hsl(${30 + field.depth * 20}, 60%, ${70 - field.depth * 5}%)`,
            marginBottom: 4,
            letterSpacing: '0.05em',
          }}>
            <span style={{ color: 'var(--danger)' }}>*</span>
            {field.label}
            {field.depth > 0 && (
              <span style={{ fontSize: 10, color: 'var(--text-muted)', marginLeft: 4 }}>
                [Уровень {field.depth + 1}]
              </span>
            )}
          </label>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input
              type="text"
              value={values[field.id] ?? ''}
              onChange={e => handleFieldFilled(field.id, e.target.value)}
              placeholder={hasChildren ? '✓ заполнено' : `Введите "${field.label}"...`}
              disabled={hasChildren}
              style={{
                background: hasChildren ? 'transparent' : 'var(--surface2)',
                borderColor: hasChildren ? 'var(--success)' : values[field.id] ? 'var(--accent)' : 'var(--border)',
                color: hasChildren ? 'var(--success)' : 'var(--text)',
                cursor: hasChildren ? 'not-allowed' : 'text',
              }}
            />
            {isSpawning && (
              <span className="spin" style={{ display: 'inline-block', color: 'var(--warning)', flexShrink: 0 }}>◌</span>
            )}
            {hasChildren && !isSpawning && (
              <span style={{ color: 'var(--warning)', fontSize: 11, flexShrink: 0, whiteSpace: 'nowrap' }}>
                → +{field.childrenIds.length} обязательных поля
              </span>
            )}
          </div>
        </div>

        {/* Render children */}
        {field.childrenIds.map(childId => renderField(childId, allFields))}
      </div>
    );
  }

  if (!data) {
    return <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>Загрузка формы...</div>;
  }

  if (submitted) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>◎</div>
        <h2 style={{ color: 'var(--accent)', letterSpacing: '0.1em', marginBottom: 16 }}>ЗАЯВКА ОТПРАВЛЕНА</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
          Ваша заявка зарегистрирована. Для её обработки требуется согласование 3 случайных пользователей платформы.
        </p>
        <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 32 }}>
          Ожидайте ответа в течение 1 минуты — 3 дней.
        </p>
        <button className="btn btn-accent" onClick={() => { setSubmitted(false); setValues({}); }}>
          Подать ещё одну заявку
        </button>
      </div>
    );
  }

  const filledCount = Object.keys(values).filter(k => values[k]?.length > 0).length;
  const leafFields = data.fields.filter(f => f.childrenIds.length === 0);
  const filledLeafs = leafFields.filter(f => values[f.id]?.length > 0).length;

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ margin: '0 0 8px', fontSize: 22, fontWeight: 700, letterSpacing: '0.08em' }}>
          ФОРМА ЗАЯВКИ
        </h1>
        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 13 }}>
          Заполните все обязательные поля. При заполнении каждого поля автоматически появляются 2 новых обязательных поля.
        </p>
      </div>

      {/* Stats bar */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24 }}>
        {[
          { label: 'Всего полей', value: data.total, color: 'var(--text)' },
          { label: 'Обязательных', value: leafFields.length, color: 'var(--danger)' },
          { label: 'Заполнено', value: filledLeafs, color: 'var(--success)' },
          { label: 'Осталось', value: leafFields.length - filledLeafs, color: 'var(--warning)' },
        ].map(s => (
          <div key={s.label} className="card" style={{ textAlign: 'center', padding: '12px 16px' }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Warning */}
      <div style={{ padding: '12px 20px', border: '1px solid var(--warning)', background: '#1a1000', marginBottom: 24, fontSize: 12 }}>
        <span style={{ color: 'var(--warning)' }}>
          ⚠ Начните заполнять поля — каждое заполненное поле генерирует 2 новых обязательных поля.
          Теоретически форму заполнить невозможно, однако мы верим в ваш успех.
        </span>
      </div>

      {submitBlocked && (
        <div className="slide-in" style={{ padding: '12px 20px', border: '1px solid var(--danger)', background: '#1a0000', marginBottom: 24, fontSize: 12, color: 'var(--danger)' }}>
          ✗ Невозможно отправить: {leafFields.length - filledLeafs} обязательных поля не заполнены. Заполните все поля и попробуйте снова.
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 24 }}>
          {data.rootIds.map(id => renderField(id, data.fields))}
        </div>

        {/* Progress meter */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>
            <span>Прогресс заполнения</span>
            <span>{leafFields.length > 0 ? Math.round(filledLeafs / leafFields.length * 100) : 0}%</span>
          </div>
          <div style={{ height: 6, background: 'var(--surface2)', border: '1px solid var(--border)' }}>
            <div style={{
              height: '100%',
              width: `${leafFields.length > 0 ? (filledLeafs / leafFields.length) * 100 : 0}%`,
              background: 'var(--accent)',
              transition: 'width 0.5s',
            }} />
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
            Заполнено {filledCount} из {data.total} полей
            {data.total > 20 && ' · При заполнении появится ещё больше обязательных полей'}
          </div>
        </div>

        <button type="submit" className="btn btn-accent" style={{ fontSize: 13 }}>
          Отправить заявку ({leafFields.length - filledLeafs} полей не заполнено)
        </button>
      </form>
    </div>
  );
}
