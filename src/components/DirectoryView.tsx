import { useState } from 'react';
import { ArrowRight, MapPin, Search } from 'lucide-react';
import { REGIONS_DATA, REGIONS_LIST } from '../data/regionsData';
import type { RegionId, Restaurant } from '../types';

interface DirectoryViewProps {
  restaurants: Restaurant[];
  onSelectRestaurant: (restaurant: Restaurant) => void;
}

export function DirectoryView({
  restaurants,
  onSelectRestaurant,
}: DirectoryViewProps) {
  const [query, setQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<RegionId | 'Tutte'>('Tutte');

  const filtered = restaurants.filter((r) => {
    const matchesRegion = regionFilter === 'Tutte' || r.regionId === regionFilter;
    const q = query.trim().toLowerCase();
    if (!q) return matchesRegion;

    const region = REGIONS_DATA[r.regionId];
    const dishNames = region.dishes
      .filter((d) => r.dishIds.includes(d.id))
      .map((d) => d.name.toLowerCase())
      .join(' ');

    return (
      matchesRegion &&
      (r.name.toLowerCase().includes(q) ||
        r.town.toLowerCase().includes(q) ||
        r.culturalTrailTitle.toLowerCase().includes(q) ||
        region.italianName.toLowerCase().includes(q) ||
        dishNames.includes(q))
    );
  });

  return (
    <section className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-stone-200">
        <div>
          <p className="text-xs font-medium text-[#9E1B1B]">
            Rete Nazionale · {restaurants.length} Locali Aderenti
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917] mt-1">
            Ristoranti Aderenti, Percorsi Culturali e Trasporti
          </h1>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cerca locale, città o piatto..."
              className="w-full sm:w-64 pl-9 pr-3 py-2 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E1B1B]"
            />
          </div>

          <select
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value as RegionId | 'Tutte')}
            className="px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E1B1B]"
          >
            <option value="Tutte">Tutte le 20 Regioni</option>
            {REGIONS_LIST.map((r) => (
              <option key={r.id} value={r.id}>
                {r.italianName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-2xl p-10 text-center">
          <p className="font-display text-xl text-[#1C1917]">
            Nessun locale trovato per questa ricerca
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setRegionFilter('Tutte');
            }}
            className="mt-3 text-sm font-semibold text-[#9E1B1B] underline underline-offset-4 cursor-pointer"
          >
            Mostra tutti i locali
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((rest) => {
            const region = REGIONS_DATA[rest.regionId];
            return (
              <article
                key={rest.id}
                className="bg-white border border-stone-200 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-[#9E1B1B]/60 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
                    <span className="flex items-center gap-1.5 font-medium text-[#1C1917]">
                      <span
                        className="inline-block w-2.5 h-2.5 rounded-sm"
                        style={{ backgroundColor: region.color }}
                        aria-hidden="true"
                      />
                      {region.italianName}
                    </span>
                    <span className="font-semibold text-[#1E4D2B]">{rest.partnerTier}</span>
                  </div>

                  <h2 className="font-display text-xl font-semibold text-[#1C1917] mt-2">
                    {rest.name}
                  </h2>
                  <p className="text-xs text-stone-500 mt-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" aria-hidden="true" />
                    <span>
                      {rest.town} ({rest.province}) · {rest.type}
                    </span>
                  </p>
                  <p className="text-sm text-stone-600 mt-2.5 line-clamp-2 leading-relaxed">
                    {rest.specialtyNote}
                  </p>
                </div>

                <div className="pt-3 border-t border-stone-200 space-y-3">
                  <div className="text-xs text-stone-600">
                    <span className="font-semibold text-[#1C1917]">Percorso affiancato:</span>{' '}
                    {rest.culturalTrailTitle}
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectRestaurant(rest)}
                    className="w-full py-2 px-3 text-xs font-semibold text-white bg-[#9E1B1B] hover:bg-[#7F1D1D] rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Apri Percorso, Orari e Noleggio</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
