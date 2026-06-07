import { useMemo, useState } from 'react';
import { findMetricsByRegionName } from '../../entities/region/selectors';
import type { RegionMetric } from '../../entities/region/types';
import { useAtlasStore } from '../../store/useAtlasStore';

type RegionSearchProps = {
  metrics: RegionMetric[];
};

export function RegionSearch({ metrics }: RegionSearchProps) {
  const [query, setQuery] = useState('');
  const selectedRegionCode = useAtlasStore((store) => store.selectedRegionCode);
  const selectRegion = useAtlasStore((store) => store.selectRegion);
  const results = useMemo(
    () => findMetricsByRegionName(metrics, query, 6),
    [metrics, query],
  );

  return (
    <section aria-label="Region lookup" className="border border-line bg-surface p-3">
      <label
        className="text-xs font-semibold uppercase tracking-[0.16em] text-muted"
        htmlFor="region-search"
      >
        Search
      </label>
      <input
        autoComplete="off"
        className="mt-3 h-10 w-full border border-line bg-background px-3 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-signal"
        id="region-search"
        onChange={(event) => setQuery(event.target.value)}
        placeholder="지역명 또는 행정코드"
        type="search"
        value={query}
      />

      <div className="mt-3 grid max-h-44 gap-1 overflow-y-auto" data-testid="search-results">
        {query.trim().length === 0 ? (
          <p className="px-1 py-2 text-sm text-muted">지역명을 입력하세요.</p>
        ) : results.length > 0 ? (
          results.map((metric) => {
            const isSelected = selectedRegionCode === metric.regionCode;

            return (
              <button
                className={`w-full border px-3 py-2 text-left text-sm transition-colors ${
                  isSelected
                    ? 'border-signal bg-signal text-white'
                    : 'border-transparent bg-background text-ink hover:border-signal'
                }`}
                data-testid="search-result"
                key={metric.regionCode}
                onClick={() => {
                  selectRegion(metric.regionCode);
                  setQuery(metric.regionName);
                }}
                type="button"
              >
                <span className="block font-semibold">{metric.regionName}</span>
                <span className="text-xs opacity-80">{metric.regionCode}</span>
              </button>
            );
          })
        ) : (
          <p className="px-1 py-2 text-sm text-muted">검색 결과가 없습니다.</p>
        )}
      </div>
    </section>
  );
}
