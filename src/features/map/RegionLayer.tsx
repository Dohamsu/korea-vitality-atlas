import type {
  AtlasLayer,
  RegionFeature,
  RegionFeatureCollection,
  RegionMetric,
} from '../../entities/region/types';
import { useAtlasStore } from '../../store/useAtlasStore';
import {
  getLayerColor,
  getLayerMetricLabel,
  getLayerMetricValue,
} from '../../shared/lib/colorScale';

type RegionLayerProps = {
  activeLayer: AtlasLayer;
  featureCollection: RegionFeatureCollection;
  metricsByRegionCode: Map<string, RegionMetric>;
};

type Bounds = {
  minLon: number;
  maxLon: number;
  minLat: number;
  maxLat: number;
};

const viewBox = {
  width: 1000,
  height: 620,
  padding: 40,
};

const collectPoints = (featureCollection: RegionFeatureCollection) =>
  featureCollection.features.flatMap((feature) => {
    if (feature.geometry.type === 'Polygon') {
      return feature.geometry.coordinates.flat();
    }

    return feature.geometry.coordinates.flat(2);
  });

const getBounds = (featureCollection: RegionFeatureCollection): Bounds => {
  const points = collectPoints(featureCollection);
  const lons = points.map((point) => point[0]);
  const lats = points.map((point) => point[1]);

  return {
    minLon: Math.min(...lons),
    maxLon: Math.max(...lons),
    minLat: Math.min(...lats),
    maxLat: Math.max(...lats),
  };
};

const projectPoint = ([lon, lat]: number[], bounds: Bounds) => {
  const usableWidth = viewBox.width - viewBox.padding * 2;
  const usableHeight = viewBox.height - viewBox.padding * 2;
  const x =
    viewBox.padding +
    ((lon - bounds.minLon) / (bounds.maxLon - bounds.minLon || 1)) *
      usableWidth;
  const y =
    viewBox.padding +
    ((bounds.maxLat - lat) / (bounds.maxLat - bounds.minLat || 1)) *
      usableHeight;

  return `${x.toFixed(2)},${y.toFixed(2)}`;
};

const polygonToPath = (rings: number[][][], bounds: Bounds) =>
  rings
    .map((ring) => {
      const [firstPoint, ...remainingPoints] = ring;
      return [
        `M ${projectPoint(firstPoint, bounds)}`,
        ...remainingPoints.map((point) => `L ${projectPoint(point, bounds)}`),
        'Z',
      ].join(' ');
    })
    .join(' ');

const featureToPath = (feature: RegionFeature, bounds: Bounds) => {
  if (feature.geometry.type === 'Polygon') {
    return polygonToPath(feature.geometry.coordinates, bounds);
  }

  return feature.geometry.coordinates
    .map((polygon) => polygonToPath(polygon, bounds))
    .join(' ');
};

export function RegionLayer({
  activeLayer,
  featureCollection,
  metricsByRegionCode,
}: RegionLayerProps) {
  const selectedRegionCode = useAtlasStore((store) => store.selectedRegionCode);
  const hoveredRegionCode = useAtlasStore((store) => store.hoveredRegionCode);
  const selectRegion = useAtlasStore((store) => store.selectRegion);
  const setHoveredRegion = useAtlasStore((store) => store.setHoveredRegion);
  const bounds = getBounds(featureCollection);

  return (
    <svg
      aria-label="Sample Korean municipal regions"
      className="absolute inset-0 h-full w-full"
      data-testid="region-layer"
      role="img"
      viewBox={`0 0 ${viewBox.width} ${viewBox.height}`}
    >
      <rect width={viewBox.width} height={viewBox.height} fill="transparent" />
      {featureCollection.features.map((feature) => {
        const regionCode = feature.properties.regionCode;
        const metric = metricsByRegionCode.get(regionCode);
        const metricValue = getLayerMetricValue(metric, activeLayer);
        const isSelected = selectedRegionCode === regionCode;
        const isHovered = hoveredRegionCode === regionCode;

        return (
          <path
            aria-label={feature.properties.regionName}
            className="cursor-pointer transition-[fill,stroke,stroke-width,opacity] duration-150"
            d={featureToPath(feature, bounds)}
            data-region-code={regionCode}
            data-layer={activeLayer}
            data-testid="region-path"
            fill={getLayerColor(metric, activeLayer)}
            key={regionCode}
            onClick={() => selectRegion(regionCode)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                selectRegion(regionCode);
              }
            }}
            onFocus={() => setHoveredRegion(regionCode)}
            onBlur={() => setHoveredRegion(undefined)}
            onMouseEnter={() => setHoveredRegion(regionCode)}
            onMouseLeave={() => setHoveredRegion(undefined)}
            opacity={metric ? 0.92 : 0.55}
            role="button"
            stroke={isSelected || isHovered ? '#1d1b18' : '#ffffff'}
            strokeWidth={isSelected ? 7 : isHovered ? 5 : 2}
            tabIndex={0}
          >
            <title>
              {metric
                ? `${metric.regionName}: ${getLayerMetricLabel(activeLayer)} ${metricValue?.toFixed(1) ?? 'N/A'}`
                : `${feature.properties.regionName}: 데이터 없음`}
            </title>
          </path>
        );
      })}
    </svg>
  );
}
