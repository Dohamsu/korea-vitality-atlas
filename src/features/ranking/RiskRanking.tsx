import { rankRegionsByRisk } from '../../entities/region/selectors';
import type { RegionMetric } from '../../entities/region/types';
import { riskLevelLabels } from '../../shared/lib/colorScale';
import { useAtlasStore } from '../../store/useAtlasStore';

type RiskRankingProps = {
  metrics: RegionMetric[];
  limit?: number;
};

export function RiskRanking({ metrics, limit = 5 }: RiskRankingProps) {
  const selectedRegionCode = useAtlasStore((store) => store.selectedRegionCode);
  const selectRegion = useAtlasStore((store) => store.selectRegion);
  const rankedMetrics = rankRegionsByRisk(metrics, 'desc', limit);

  return (
    <section
      aria-label="Risk ranking"
      className="border border-line bg-surface p-3"
      data-testid="risk-ranking"
    >
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            Ranking
          </p>
          <h2 className="mt-1 text-base font-semibold text-ink">위험 상위 지역</h2>
        </div>
        <span className="text-xs text-muted">Top {rankedMetrics.length}</span>
      </div>

      <ol className="mt-3 grid gap-2">
        {rankedMetrics.map((metric, index) => {
          const isSelected = selectedRegionCode === metric.regionCode;

          return (
            <li key={metric.regionCode}>
              <button
                className={`grid w-full grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-2 border px-2 py-2 text-left transition-colors ${
                  isSelected
                    ? 'border-signal bg-signal text-white'
                    : 'border-line bg-background text-ink hover:border-signal'
                }`}
                data-testid="ranking-item"
                onClick={() => selectRegion(metric.regionCode)}
                type="button"
              >
                <span className="text-sm font-semibold tabular-nums">
                  {index + 1}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">
                    {metric.regionName}
                  </span>
                  <span className="block truncate text-xs opacity-75">
                    {riskLevelLabels[metric.riskLevel]}
                  </span>
                </span>
                <span className="text-sm font-semibold tabular-nums">
                  {metric.riskScore.toFixed(1)}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
