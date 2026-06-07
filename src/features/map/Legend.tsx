import type { AtlasLayer } from '../../entities/region/types';
import {
  getLayerLegendItems,
  layerLabels,
  UNKNOWN_LAYER_COLOR,
} from '../../shared/lib/colorScale';

type LegendProps = {
  layer: AtlasLayer;
};

export function Legend({ layer }: LegendProps) {
  return (
    <div
      aria-label={`${layerLabels[layer]} legend`}
      className="rounded border border-line bg-surface/95 p-3 shadow-panel"
      data-testid="risk-legend"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
        {layerLabels[layer]}
      </p>
      <div className="mt-3 grid gap-2">
        {getLayerLegendItems(layer).map((item) => (
          <div key={item.label} className="flex items-center gap-2 text-xs text-ink">
            <span
              aria-hidden="true"
              className="h-3 w-3 rounded-sm border border-black/10"
              style={{ backgroundColor: item.color }}
            />
            <span>{item.label}</span>
          </div>
        ))}
        <div className="flex items-center gap-2 text-xs text-muted">
          <span
            aria-hidden="true"
            className="h-3 w-3 rounded-sm border border-black/10"
            style={{ backgroundColor: UNKNOWN_LAYER_COLOR }}
          />
          <span>데이터 없음</span>
        </div>
      </div>
    </div>
  );
}
