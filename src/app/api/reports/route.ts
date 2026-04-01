import { NextResponse } from 'next/server';

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomPercent() {
  return rand(-47, 9847);
}

function randomTrend() {
  return Math.random() > 0.5 ? '▲' : '▽';
}

function generateChartData(points: number) {
  return Array.from({ length: points }, () => rand(5, 100));
}

export async function GET() {
  const sections = [
    {
      title: 'Сводка KPI за квартал',
      metrics: [
        { label: 'Индекс синергии', value: `${randomPercent()}%`, trend: randomTrend(), color: '#d4a017' },
        { label: 'Скорость спринта', value: `${rand(-23, 847)} story points`, trend: randomTrend(), color: '#ef4444' },
        { label: 'Удовлетворённость заказчика', value: `${randomPercent()}%`, trend: randomTrend(), color: '#22c55e' },
        { label: 'ROI блокчейн-интеграции', value: `${randomPercent()}%`, trend: randomTrend(), color: '#8b5cf6' },
        { label: 'Agile Maturity Score', value: 'Pre-Waterfall', trend: '▽', color: '#f59e0b' },
        { label: 'Коэффициент Kanban-потока', value: `${(Math.random() * 0.001).toFixed(7)}`, trend: randomTrend(), color: '#06b6d4' },
      ],
    },
    {
      title: 'Динамика производительности',
      chart: { type: 'bar', data: generateChartData(12), labels: ['Янв','Фев','Мар','Апр','Май','Июн','Июл','Авг','Сен','Окт','Ноя','Дек'] },
    },
    {
      title: 'Матрица рисков (по модели PESTLE-SWOT)',
      metrics: [
        { label: 'Политические риски', value: `${rand(0, 100)}%`, trend: randomTrend(), color: '#ef4444' },
        { label: 'Экономические риски', value: `${rand(0, 100)}%`, trend: randomTrend(), color: '#f97316' },
        { label: 'Социальные риски', value: `${rand(0, 100)}%`, trend: randomTrend(), color: '#eab308' },
        { label: 'Технологические риски', value: `${rand(0, 100)}%`, trend: randomTrend(), color: '#84cc16' },
        { label: 'Правовые риски', value: `${rand(0, 100)}%`, trend: randomTrend(), color: '#06b6d4' },
        { label: 'Экологические риски', value: `${rand(0, 100)}%`, trend: randomTrend(), color: '#8b5cf6' },
      ],
    },
    {
      title: 'Тренд выгорания команды vs. Индекс квантовой доставки',
      chart: { type: 'line', data: generateChartData(24), data2: generateChartData(24) },
    },
    ...Array.from({ length: 12 }, (_, i) => ({
      title: `Приложение ${i + 1}: Детализация показателя "${['Вовлечённости', 'Конверсии', 'Ретенции', 'Когортного анализа', 'Атрибуции', 'Скорости потока', 'Индекса зрелости', 'Блокчейн-валидации', 'NPS по микросегментам', 'MVP-гипотез', 'OKR-каскадирования', 'Технического долга'][i]}"`,
      metrics: Array.from({ length: rand(4, 8) }, (_, j) => ({
        label: `Субпоказатель ${j + 1}.${rand(1, 99)}`,
        value: `${randomPercent()}%`,
        trend: randomTrend(),
        color: ['#d4a017', '#ef4444', '#22c55e', '#8b5cf6', '#06b6d4'][j % 5],
      })),
      chart: { type: 'bar', data: generateChartData(rand(6, 16)), labels: [] as string[] },
    })),
    {
      title: 'Заключение и рекомендации',
      text: `На основании проведённого комплексного анализа ${rand(1000, 9999)} метрик за ${rand(3, 7)} отчётных периодов, рабочая группа пришла к выводу, что текущие показатели платформы находятся в диапазоне ${rand(10, 90)}–${rand(91, 200)}% от прогнозируемых значений. Рекомендуется провести реструктуризацию беклога, синхронизировать OKR с KPI верхнего уровня и запланировать стратегическую сессию по уточнению vision. Следующий отчёт будет содержать ещё ${rand(20, 80)} страниц дополнительной аналитики.`,
    },
  ];

  return NextResponse.json({
    title: 'Комплексный аналитический отчёт по платформе SEAMLESS',
    subtitle: `IPS INC. × Отчётный период Q${rand(1, 4)}/${rand(2023, 2025)}`,
    generatedAt: new Date().toISOString(),
    pageCount: 50,
    sections,
  });
}
