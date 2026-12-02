import { useState } from 'react';
import italyMap from '@svg-maps/italy';
import { REGIONS_DATA } from '../data/regionsData';
import type { MacroArea, RegionId, Restaurant } from '../types';

interface ItalyPeninsulaMapProps {
  selectedRegionId: RegionId | null;
  onSelectRegion: (regionId: RegionId) => void;
  macroFilter: MacroArea | 'Tutte';
  restaurants: Restaurant[];
}

export function ItalyPeninsulaMap({
  selectedRegionId,
  onSelectRegion,
  macroFilter,
  restaurants,
}: ItalyPeninsulaMapProps) {
  const [hoveredRegionId, setHoveredRegionId] = useState<RegionId | null>(null);

  const activeHoverData = hoveredRegionId ? REGIONS_DATA[hoveredRegionId] : null;
  const activeSelectedData = selectedRegionId ? REGIONS_DATA[selectedRegionId] : null;
  const previewRegion = activeHoverData || activeSelectedData;

  const getRegionRestaurantCount = (id: RegionId) =>
    restaurants.filter((r) => r.regionId === id).length;

  return (
    <div className="relative flex flex-col items-center justify-center w-full">
      {/* Cartographic map container */}
      <div className="relative w-full max-w-[560px] mx-auto">
        <svg
          viewBox={italyMap.viewBox}
          className="w-full h-auto max-h-[680px] drop-shadow-sm select-none"
          role="img"
          aria-label="Mappa interattiva delle venti regioni italiane"
        >
          {(italyMap.locations as Array<{ id: string; name: string; path: string }>).map((loc) => {
            const regionId = loc.id as RegionId;
            const region = REGIONS_DATA[regionId];
            if (!region) return null;

            const isSelected = selectedRegionId === regionId;
            const isHovered = hoveredRegionId === regionId;
            const matchesFilter =
              macroFilter === 'Tutte' || region.macroArea === macroFilter;

            const fillColor = isSelected || isHovered ? region.hoverColor : region.color;

            return (
              <path
                key={loc.id}
                d={loc.path}
                tabIndex={0}
                role="button"
                aria-label={`${region.italianName}: ${region.dishes.length} piatti tipici, ${getRegionRestaurantCount(regionId)} ristoranti aderenti`}
                aria-pressed={isSelected}
                onClick={() => onSelectRegion(regionId)}
                onMouseEnter={() => setHoveredRegionId(regionId)}
                onMouseLeave={() => setHoveredRegionId(null)}
                onFocus={() => setHoveredRegionId(regionId)}
                onBlur={() => setHoveredRegionId(null)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectRegion(regionId);
                  }
                }}
                fill={fillColor}
                fillOpacity={matchesFilter ? (isSelected ? 1 : 0.92) : 0.25}
                stroke={isSelected ? '#1C1917' : '#FBF9F5'}
                strokeWidth={isSelected ? 2.8 : isHovered ? 2.2 : 1.4}
                strokeLinejoin="round"
                className="cursor-pointer transition-[fill,fill-opacity,stroke-width] duration-150 focus:outline-none"
              />
            );
          })}

          {/* Subtle region markers for crisp visual orientation */}
          {Object.values(REGIONS_DATA).map((region) => {
            const isSelected = selectedRegionId === region.id;
            const matchesFilter =
              macroFilter === 'Tutte' || region.macroArea === macroFilter;
            if (!matchesFilter) return null;

            return (
              <g
                key={`marker-${region.id}`}
                transform={`translate(${region.labelCoords.x}, ${region.labelCoords.y})`}
                className="pointer-events-none"
              >
                <circle
                  r={isSelected ? 5 : 3}
                  fill={isSelected ? '#1C1917' : '#FBF9F5'}
                  stroke="#1C1917"
                  strokeWidth={isSelected ? 2 : 1.1}
                />
              </g>
            );
          })}
        </svg>

        {/* Floating cartographic inspector card (top-right inside map frame) */}
        <div className="mt-3 sm:mt-0 sm:absolute sm:top-4 sm:right-2 bg-white/95 backdrop-blur-sm border border-stone-200 rounded-xl px-4 py-3 shadow-sm max-w-[250px] mx-auto sm:mx-0">
          {previewRegion ? (
            <div>
              <div className="flex items-center gap-2 text-xs text-stone-500">
                <span
                  className="inline-block w-3 h-3 rounded-sm shrink-0 border border-stone-300"
                  style={{ backgroundColor: previewRegion.color }}
                  aria-hidden="true"
                />
                <span>{previewRegion.macroArea}</span>
                <span aria-hidden="true">·</span>
                <span>{previewRegion.capital}</span>
              </div>
              <p className="font-display text-lg font-semibold text-[#1C1917] mt-0.5 leading-snug">
                {previewRegion.italianName}
              </p>
              <p className="text-xs text-stone-600 mt-1 tabular-nums">
                {previewRegion.dishes.length} piatti tipici ·{' '}
                {getRegionRestaurantCount(previewRegion.id)} locali aderenti
              </p>
            </div>
          ) : (
            <div>
              <p className="text-xs font-medium text-stone-500">Atlante d’Italia</p>
              <p className="font-display text-base font-semibold text-[#1C1917] mt-0.5">
                Seleziona una regione sulla penisola
              </p>
              <p className="text-xs text-stone-600 mt-1">
                Ogni regione ha il suo colore: clicca per scoprire ricette locali, bevande e osterie.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
