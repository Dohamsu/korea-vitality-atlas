import type {
  RegionFeatureCollection,
  RegionMetric,
} from '../../entities/region/types';
import { layerLabels } from '../../shared/lib/colorScale';
import { useAtlasStore } from '../../store/useAtlasStore';
import { Legend } from './Legend';
import { RegionLayer } from './RegionLayer';

type KoreaMapProps = {
  featureCollection: RegionFeatureCollection;
  metrics: RegionMetric[];
};

export function KoreaMap({ featureCollection, metrics }: KoreaMapProps) {
  const activeLayer = useAtlasStore((store) => store.activeLayer);
  const metricsByRegionCode = new Map(
    metrics.map((metric) => [metric.regionCode, metric]),
  );

  return (
    <section
      aria-label="Korea vitality choropleth map"
      className="relative min-h-[520px] overflow-hidden rounded border border-line bg-[#d7e3dc] shadow-panel md:min-h-[680px]"
      data-testid="korea-map"
    >
      <div className="leaflet-container absolute inset-0 z-0 bg-[#d7e3dc]">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-70"
          style={{
            backgroundImage:
              'linear-gradient(90deg, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(rgba(255,255,255,0.2) 1px, transparent 1px)',
            backgroundSize: '64px 64px',
          }}
        />
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(255,255,255,0.58),transparent_54%)]" />
        <RegionLayer
          activeLayer={activeLayer}
          featureCollection={featureCollection}
          metricsByRegionCode={metricsByRegionCode}
        />
      </div>

      <div className="absolute left-3 top-3 z-10 max-w-[min(280px,calc(100%-1.5rem))] rounded border border-line bg-surface/95 px-3 py-2 shadow-panel">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
          Stage 4 sample
        </p>
        <p className="mt-1 text-sm font-semibold text-ink">
          {layerLabels[activeLayer]} choropleth
        </p>
      </div>

      <div className="absolute bottom-9 left-3 z-10">
        <Legend layer={activeLayer} />
      </div>

      <div className="leaflet-control-attribution absolute bottom-0 right-0 z-10 bg-white/90 px-2 py-1 text-[11px] text-muted">
        © OpenStreetMap contributors | Leaflet
      </div>
    </section>
  );
}
