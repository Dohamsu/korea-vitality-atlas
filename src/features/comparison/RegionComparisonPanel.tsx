import { getMetricByRegionCode } from '../../entities/region/selectors';
import type { RegionMetric } from '../../entities/region/types';
import { riskLevelLabels } from '../../shared/lib/colorScale';
import { useAtlasStore } from '../../store/useAtlasStore';

type RegionComparisonPanelProps = {
  metrics: RegionMetric[];
};

const formatPercent = (value: number) => `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;

const comparisonRows = [
  {
    label: '위험점수',
    value: (metric: RegionMetric) => metric.riskScore.toFixed(1),
  },
  {
    label: '위험등급',
    value: (metric: RegionMetric) => riskLevelLabels[metric.riskLevel],
  },
  {
    label: '고령화율',
    value: (metric: RegionMetric) => `${metric.agingRate.toFixed(1)}%`,
  },
  {
    label: '청년비율',
    value: (metric: RegionMetric) => `${metric.youthRate.toFixed(1)}%`,
  },
  {
    label: '인구증감',
    value: (metric: RegionMetric) => formatPercent(metric.populationChangeRate),
  },
];

export function RegionComparisonPanel({ metrics }: RegionComparisonPanelProps) {
  const selectedRegionCode = useAtlasStore((store) => store.selectedRegionCode);
  const compareRegionCode = useAtlasStore((store) => store.compareRegionCode);
  const setCompareRegion = useAtlasStore((store) => store.setCompareRegion);
  const selectedMetric =
    getMetricByRegionCode(metrics, selectedRegionCode ?? '') ?? metrics[0];
  const defaultCompareMetric =
    metrics.find((metric) => metric.regionCode !== selectedMetric.regionCode) ??
    selectedMetric;
  const compareMetric =
    compareRegionCode && compareRegionCode !== selectedMetric.regionCode
      ? getMetricByRegionCode(metrics, compareRegionCode) ?? defaultCompareMetric
      : defaultCompareMetric;

  return (
    <section
      aria-label="Region comparison"
      className="border border-line bg-surface p-3"
      data-testid="comparison-panel"
    >
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            Compare
          </p>
          <h2 className="mt-1 text-base font-semibold text-ink">지역 비교</h2>
        </div>
        <select
          aria-label="Compare region"
          className="h-9 max-w-[52%] border border-line bg-background px-2 text-sm text-ink"
          onChange={(event) => setCompareRegion(event.target.value)}
          value={compareMetric.regionCode}
        >
          {metrics
            .filter((metric) => metric.regionCode !== selectedMetric.regionCode)
            .map((metric) => (
              <option key={metric.regionCode} value={metric.regionCode}>
                {metric.regionName}
              </option>
            ))}
        </select>
      </div>

      <div className="mt-3 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2 text-sm">
        <div className="min-w-0 bg-background p-2">
          <p className="truncate font-semibold text-ink">
            {selectedMetric.regionName}
          </p>
          <p className="text-xs text-muted">선택 지역</p>
        </div>
        <div className="min-w-0 bg-background p-2">
          <p className="truncate font-semibold text-ink">
            {compareMetric.regionName}
          </p>
          <p className="text-xs text-muted">비교 지역</p>
        </div>
      </div>

      <dl className="mt-3 grid gap-2 text-sm">
        {comparisonRows.map((row) => (
          <div
            className="grid grid-cols-[5rem_minmax(0,1fr)_minmax(0,1fr)] gap-2 border-t border-line pt-2"
            key={row.label}
          >
            <dt className="text-xs text-muted">{row.label}</dt>
            <dd className="min-w-0 font-semibold text-ink">
              {row.value(selectedMetric)}
            </dd>
            <dd className="min-w-0 font-semibold text-ink">
              {row.value(compareMetric)}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
