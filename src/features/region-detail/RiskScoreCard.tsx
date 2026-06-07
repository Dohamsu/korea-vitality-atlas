import type { RegionMetric } from '../../entities/region/types';
import { getRiskColor, riskLevelLabels } from '../../shared/lib/colorScale';

type RiskScoreCardProps = {
  metric: RegionMetric;
};

function formatPopulation(value: number) {
  return new Intl.NumberFormat('ko-KR').format(value);
}

function formatPercent(value: number) {
  return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;
}

export function RiskScoreCard({ metric }: RiskScoreCardProps) {
  const metricBars = [
    { label: '고령화', value: metric.agingRate, max: 50 },
    { label: '인구감소', value: Math.max(0, -metric.populationChangeRate), max: 8 },
    { label: '청년 부족', value: Math.max(0, 35 - metric.youthRate), max: 35 },
  ];

  return (
    <article className="rounded border border-line bg-background p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            Project composite index
          </p>
          <p className="mt-2 text-4xl font-semibold leading-none text-ink">
            {metric.riskScore.toFixed(1)}
          </p>
        </div>
        <span
          className="rounded px-2 py-1 text-xs font-semibold text-white"
          style={{ backgroundColor: getRiskColor(metric.riskLevel) }}
        >
          {riskLevelLabels[metric.riskLevel]}
        </span>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="text-muted">총인구</dt>
          <dd className="mt-1 font-semibold text-ink">
            {formatPopulation(metric.populationTotal)}명
          </dd>
        </div>
        <div>
          <dt className="text-muted">인구 증감률</dt>
          <dd className="mt-1 font-semibold text-ink">
            {formatPercent(metric.populationChangeRate)}
          </dd>
        </div>
        <div>
          <dt className="text-muted">고령화율</dt>
          <dd className="mt-1 font-semibold text-ink">
            {metric.agingRate.toFixed(1)}%
          </dd>
        </div>
        <div>
          <dt className="text-muted">청년비율</dt>
          <dd className="mt-1 font-semibold text-ink">
            {metric.youthRate.toFixed(1)}%
          </dd>
        </div>
      </dl>

      <div
        aria-label="Composite risk signal visualization"
        className="mt-5 grid h-28 grid-cols-3 items-end gap-3 border-t border-line pt-4"
      >
        {metricBars.map((bar) => {
          const height = `${Math.min(100, Math.max(8, (bar.value / bar.max) * 100))}%`;

          return (
            <div className="flex h-full flex-col justify-end gap-2" key={bar.label}>
              <div className="flex flex-1 items-end rounded bg-line/60">
                <div
                  aria-hidden="true"
                  className="w-full rounded bg-signal shadow-[0_-10px_22px_rgba(47,158,115,0.18)]"
                  style={{ height }}
                />
              </div>
              <span className="text-center text-[11px] font-semibold text-muted">
                {bar.label}
              </span>
            </div>
          );
        })}
      </div>
    </article>
  );
}
