import { getAppMetadata } from './appMetadata';
import { useEffect, useState } from 'react';
import { RegionComparisonPanel } from '../features/comparison/RegionComparisonPanel';
import { LayerToggle } from '../features/filters/LayerToggle';
import { KoreaMap } from '../features/map/KoreaMap';
import { RiskRanking } from '../features/ranking/RiskRanking';
import { RegionDetailPanel } from '../features/region-detail/RegionDetailPanel';
import { RegionSearch } from '../features/search/RegionSearch';
import { useAtlasStore } from '../store/useAtlasStore';
import { loadDataset, type AtlasDataset } from '../shared/data/loadDataset';

export function App() {
  const metadata = getAppMetadata();
  const [dataset, setDataset] = useState<AtlasDataset>();
  const [error, setError] = useState<string>();
  const selectRegion = useAtlasStore((store) => store.selectRegion);

  useEffect(() => {
    let isMounted = true;

    loadDataset()
      .then((loadedDataset) => {
        if (!isMounted) return;

        setDataset(loadedDataset);
        selectRegion(loadedDataset.metrics[0]?.regionCode ?? '');
      })
      .catch((caughtError: unknown) => {
        if (!isMounted) return;

        setError(
          caughtError instanceof Error
            ? caughtError.message
            : 'Failed to load sample dataset.',
        );
      });

    return () => {
      isMounted = false;
    };
  }, [selectRegion]);

  return (
    <main className="min-h-screen overflow-x-hidden bg-background text-ink">
      <section className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-5 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 border-b border-line pb-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-signal">
              Population vitality map
            </p>
            <h1 className="text-3xl font-semibold leading-tight sm:text-4xl">
              {metadata.title}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted sm:text-base">
              {metadata.description}
            </p>
          </div>
          <div
            aria-label="Data source status"
            className="border-l-4 border-caution bg-surface p-4 text-sm shadow-panel md:max-w-sm"
          >
            <p className="font-semibold uppercase tracking-[0.16em] text-caution">
              {metadata.dataSourcePlaceholder}
            </p>
            <p className="mt-2 leading-6 text-muted">{metadata.disclaimer}</p>
          </div>
        </header>

        <div className="grid flex-1 gap-4 py-5 md:grid-cols-[minmax(0,1fr)_380px] md:items-start">
          {error ? (
            <div
              className="rounded border border-caution bg-surface p-5 text-sm text-ink"
              role="alert"
            >
              <p className="font-semibold">Dataset could not be loaded.</p>
              <p className="mt-2 text-muted">{error}</p>
            </div>
          ) : dataset && dataset.metrics.length === 0 ? (
            <div className="rounded border border-line bg-surface p-5 text-sm text-muted">
              <p className="font-semibold text-ink">No regions available.</p>
              <p className="mt-2">
                The static dataset loaded, but it does not contain any validated
                region metrics.
              </p>
            </div>
          ) : dataset ? (
            <>
              <div className="grid min-w-0 gap-4">
                <KoreaMap
                  featureCollection={dataset.featureCollection}
                  metrics={dataset.metrics}
                />
              </div>
              <div className="order-first grid min-w-0 gap-3 pb-36 md:sticky md:top-4 md:order-none md:pb-0">
                <LayerToggle />
                <RegionSearch metrics={dataset.metrics} />
                <RiskRanking metrics={dataset.metrics} />
                <RegionComparisonPanel metrics={dataset.metrics} />
                <div className="fixed inset-x-0 bottom-0 z-20 md:static md:z-auto">
                  <RegionDetailPanel
                    manifest={dataset.manifest}
                    metrics={dataset.metrics}
                  />
                </div>
              </div>
            </>
          ) : (
            <div
              aria-live="polite"
              className="rounded border border-line bg-surface p-5 text-sm text-muted"
              role="status"
            >
              <p className="font-semibold text-ink">Loading sample dataset...</p>
              <div className="mt-4 grid gap-2" aria-hidden="true">
                <div className="h-3 w-3/4 animate-pulse rounded bg-line" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-line" />
              </div>
            </div>
          )}
        </div>

        <div className="grid gap-3 border-t border-line pb-36 pt-4 text-sm text-muted sm:grid-cols-3 md:pb-0">
          <p>No server</p>
          <p>No database</p>
          <p>No paid API-key services</p>
        </div>
      </section>
    </main>
  );
}
