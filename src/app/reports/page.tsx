'use client';
import { useState } from 'react';

interface Metric {
  label: string;
  value: string;
  trend: string;
  color: string;
}

interface ChartData {
  type: 'bar' | 'line';
  data: number[];
  data2?: number[];
  labels?: string[];
}

interface Section {
  title: string;
  metrics?: Metric[];
  chart?: ChartData;
  text?: string;
}

interface ReportData {
  title: string;
  subtitle: string;
  generatedAt: string;
  pageCount: number;
  sections: Section[];
}

function BarChart({ data, labels, color = 'var(--accent)' }: { data: number[]; labels?: string[]; color?: string }) {
  const max = Math.max(...data, 1);
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 120, padding: '0 8px' }}>
      {data.map((v, i) => (
        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end', gap: 4 }}>
          <div style={{
            width: '100%',
            height: `${(v / max) * 90}%`,
            background: color,
            opacity: 0.7 + (i / data.length) * 0.3,
            minHeight: 2,
          }} />
          {labels && labels[i] && (
            <div style={{ fontSize: 9, color: 'var(--text-muted)', textAlign: 'center', overflow: 'hidden', whiteSpace: 'nowrap', width: '100%', textOverflow: 'ellipsis' }}>
              {labels[i]}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function LineChart({ data, data2 }: { data: number[]; data2?: number[] }) {
  const allData = [...data, ...(data2 ?? [])];
  const max = Math.max(...allData, 1);
  const width = 400;
  const height = 100;

  function toPath(points: number[]): string {
    return points.map((v, i) => {
      const x = (i / (points.length - 1)) * width;
      const y = height - (v / max) * height;
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');
  }

  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 120, display: 'block' }}>
      <path d={toPath(data)} fill="none" stroke="var(--accent)" strokeWidth="2" />
      {data2 && <path d={toPath(data2)} fill="none" stroke="var(--danger)" strokeWidth="2" strokeDasharray="4 2" />}
    </svg>
  );
}

export default function ReportsPage() {
  const [report, setReport] = useState<ReportData | null>(null);
  const [generating, setGenerating] = useState(false);
  const [fakeProgress, setFakeProgress] = useState(0);

  async function generateReport() {
    setGenerating(true);
    setReport(null);

    // Fake progress that jumps around
    const steps = [0, 8, 23, 11, 47, 34, 72, 61, 89, 78, 95, 100];
    for (const step of steps) {
      setFakeProgress(step);
      await new Promise(r => setTimeout(r, 200 + Math.random() * 300));
    }

    const res = await fetch('/api/reports');
    const data = await res.json();
    setReport(data);
    setGenerating(false);
  }

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ margin: '0 0 8px', fontSize: 22, fontWeight: 700, letterSpacing: '0.08em' }}>ОТЧЁТЫ</h1>
        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 13 }}>
          Автоматически генерируется {report?.pageCount ?? 50}-страничный отчёт с графиками, которые ничего не значат.
        </p>
      </div>

      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 32 }}>
        <button className="btn btn-accent" onClick={generateReport} disabled={generating} style={{ fontSize: 13 }}>
          {generating
            ? <><span className="spin" style={{ display: 'inline-block' }}>◌</span> Генерация отчёта...</>
            : '▤ Сгенерировать комплексный отчёт'}
        </button>
        {report && (
          <button className="btn" onClick={generateReport} style={{ fontSize: 11 }}>
            Перегенерировать (будут другие случайные данные)
          </button>
        )}
      </div>

      {/* Fake progress */}
      {generating && (
        <div style={{ marginBottom: 32 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>
            <span>Анализ {(fakeProgress * 523).toFixed(0)} метрик...</span>
            <span>{fakeProgress}%</span>
          </div>
          <div style={{ height: 6, background: 'var(--surface2)', border: '1px solid var(--border)' }}>
            <div style={{ height: '100%', width: `${fakeProgress}%`, background: 'var(--accent)', transition: 'width 0.3s' }} />
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
            {[
              'Агрегируем данные из 47 источников...',
              'Применяем PESTLE-SWOT матрицу...',
              'Генерируем бессмысленные графики...',
              'Рассчитываем индекс синергии...',
              'Верстаем 50 страниц...',
            ][Math.floor(fakeProgress / 20)]}
          </div>
        </div>
      )}

      {report && (
        <div style={{ border: '1px solid var(--border)', background: 'var(--surface)' }}>
          {/* Report header */}
          <div style={{ padding: '32px', borderBottom: '1px solid var(--border)', background: 'var(--surface2)' }}>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.15em', marginBottom: 8 }}>
              КОНФИДЕНЦИАЛЬНО // ASTRO TECHNOLOGIES
            </div>
            <h2 style={{ margin: '0 0 8px', fontSize: 20, fontWeight: 700, letterSpacing: '0.05em' }}>{report.title}</h2>
            <div style={{ fontSize: 13, color: 'var(--accent)', marginBottom: 8 }}>{report.subtitle}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              Сгенерировано: {new Date(report.generatedAt).toLocaleString('ru-RU')} ·
              Страниц: {report.pageCount} ·
              Метрик: {(Math.random() * 9000 + 1000).toFixed(0)}
            </div>
          </div>

          {/* Sections */}
          <div style={{ padding: '24px' }}>
            {report.sections.map((section, idx) => (
              <div key={idx} style={{
                marginBottom: 32,
                paddingBottom: 32,
                borderBottom: idx < report.sections.length - 1 ? '1px solid var(--border)' : 'none',
              }}>
                {/* Page number */}
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 8, letterSpacing: '0.1em' }}>
                  СТРАНИЦА {idx * 3 + 1}–{idx * 3 + 3} ИЗ {report.pageCount}
                </div>
                <h3 style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 700, letterSpacing: '0.05em', color: 'var(--accent)' }}>
                  {section.title}
                </h3>

                {section.metrics && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 16 }}>
                    {section.metrics.map((m, mi) => (
                      <div key={mi} style={{ padding: '12px 16px', background: 'var(--surface2)', border: '1px solid var(--border)' }}>
                        <div style={{ fontSize: 18, fontWeight: 700, color: m.color, marginBottom: 4 }}>
                          {m.trend} {m.value}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{m.label}</div>
                      </div>
                    ))}
                  </div>
                )}

                {section.chart && (
                  <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', padding: '16px', marginBottom: 8 }}>
                    {section.chart.type === 'bar'
                      ? <BarChart data={section.chart.data} labels={section.chart.labels} />
                      : <LineChart data={section.chart.data} data2={section.chart.data2} />
                    }
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', textAlign: 'center', marginTop: 8 }}>
                      Рис. {idx + 1}. {section.title} (данные за период)
                    </div>
                  </div>
                )}

                {section.text && (
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.7, padding: '16px', background: 'var(--surface2)', border: '1px solid var(--border)' }}>
                    {section.text}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Footer */}
          <div style={{ padding: '16px 32px', borderTop: '1px solid var(--border)', background: 'var(--surface2)', display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)' }}>
            <span>© ASTRO TECHNOLOGIES · SEAMLESS PLATFORM</span>
            <span>Данный отчёт содержит {(Math.random() * 47 + 3).toFixed(0)} графиков, {(Math.random() * 200 + 50).toFixed(0)} таблиц и {(Math.random() * 5000 + 1000).toFixed(0)} цифр</span>
          </div>
        </div>
      )}
    </div>
  );
}
