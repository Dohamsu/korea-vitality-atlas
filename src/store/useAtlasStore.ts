import { useSyncExternalStore } from 'react';
import type { AtlasLayer } from '../entities/region/types';

type AtlasState = {
  activeLayer: AtlasLayer;
  compareRegionCode?: string;
  selectedRegionCode?: string;
  hoveredRegionCode?: string;
};

type AtlasStore = AtlasState & {
  setActiveLayer: (layer: AtlasLayer) => void;
  setCompareRegion: (regionCode?: string) => void;
  selectRegion: (regionCode: string) => void;
  clearSelectedRegion: () => void;
  setHoveredRegion: (regionCode?: string) => void;
};

type Listener = () => void;

let state: AtlasState = {
  activeLayer: 'risk',
};
const listeners = new Set<Listener>();

const emit = () => {
  listeners.forEach((listener) => listener());
};

const setState = (nextState: Partial<AtlasState>) => {
  state = { ...state, ...nextState };
  emit();
};

const actions = {
  setActiveLayer(layer: AtlasLayer) {
    setState({ activeLayer: layer });
  },
  setCompareRegion(regionCode?: string) {
    setState({ compareRegionCode: regionCode });
  },
  selectRegion(regionCode: string) {
    setState({ selectedRegionCode: regionCode });
  },
  clearSelectedRegion() {
    setState({ selectedRegionCode: undefined });
  },
  setHoveredRegion(regionCode?: string) {
    setState({ hoveredRegionCode: regionCode });
  },
};

const getSnapshot = (): AtlasStore => ({
  ...state,
  ...actions,
});

export function useAtlasStore<T>(selector: (store: AtlasStore) => T): T {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => selector(getSnapshot()),
    () => selector(getSnapshot()),
  );
}

useAtlasStore.getState = getSnapshot;
useAtlasStore.setState = setState;
