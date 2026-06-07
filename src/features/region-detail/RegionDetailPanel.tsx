import type { DataManifest, RegionMetric } from '../../entities/region/types';
import { useAtlasStore } from '../../store/useAtlasStore';
import { DataSourceBadge } from './DataSourceBadge';
import { RiskScoreCard } from './RiskScoreCard';

type RegionDetailPanelProps = {
  metrics: RegionMetric[];
  manifest: DataManifest;
};

export function RegionDetailPanel({ metrics, manifest }: RegionDetailPanelProps) {
  const selectedRegionCode = useAtlasStore((store) => store.selectedRegionCode);
  const fallbackMetric = metrics[0];
  const selectedMetric =
    metrics.find((metric) => metric.regionCode === selectedRegionCode) ??
    fallbackMetric;

  return (
    <aside
      aria-label="Selected region detail"
      className="max-h-[72vh] overflow-y-auto border-t border-line bg-surface p-5 shadow-panel md:max-h-none md:overflow-visible md:border md:p-6"
      data-testid="region-detail-panel"
    >
      <div className="mx-auto mb-4 h-1 w-12 rounded-full bg-line md:hidden" />
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-signal">
        Selected region
      </p>
      <h2 className="mt-2 text-2xl font-semibold leading-tight text-ink">
        {selectedMetric.regionName}
      </h2>
      <p className="mt-2 text-sm text-muted">
        {selectedMetric.sidoName} · {selectedMetric.sigunguName} ·{' '}
        {selectedMetric.sourceYear}
      </p>

      <div className="mt-5">
        <RiskScoreCard metric={selectedMetric} />
      </div>

      <p className="mt-4 rounded border border-caution/40 bg-caution/10 p-3 text-sm leading-6 text-ink">
        본 점수는 공개 인구 데이터를 기반으로 한 프로젝트 자체 합성
        지표이며, 정부/통계기관의 공식 소멸위험 지표가 아닙니다.
      </p>

      <div className="mt-4">
        <DataSourceBadge manifest={manifest} metric={selectedMetric} />
      </div>
    </aside>
  );
}
