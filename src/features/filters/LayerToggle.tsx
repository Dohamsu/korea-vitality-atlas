import type { AtlasLayer } from '../../entities/region/types';
import { layerLabels } from '../../shared/lib/colorScale';
import { useAtlasStore } from '../../store/useAtlasStore';

const layers: AtlasLayer[] = ['risk', 'aging', 'youth', 'population-change'];

export function LayerToggle() {
  const activeLayer = useAtlasStore((store) => store.activeLayer);
  const setActiveLayer = useAtlasStore((store) => store.setActiveLayer);

  return (
    <section aria-label="Map layer" className="border border-line bg-surface p-3">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
        Layer
      </p>
      <div
        className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-2"
        role="group"
      >
        {layers.map((layer) => {
          const isActive = activeLayer === layer;

          return (
            <button
              aria-pressed={isActive}
              className={`min-h-10 border px-3 py-2 text-sm font-semibold transition-colors ${
                isActive
                  ? 'border-signal bg-signal text-white'
                  : 'border-line bg-background text-ink hover:border-signal'
              }`}
              data-testid={`layer-toggle-${layer}`}
              key={layer}
              onClick={() => setActiveLayer(layer)}
              type="button"
            >
              {layerLabels[layer]}
            </button>
          );
        })}
      </div>
    </section>
  );
}
