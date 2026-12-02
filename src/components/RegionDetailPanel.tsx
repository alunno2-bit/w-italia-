import { useState } from 'react';
import { ArrowRight, Clock, MapPin, Plus, Trash2, UtensilsCrossed, Wine } from 'lucide-react';
import type { Dish, RegionData, Restaurant, StoredCustomProduct } from '../types';
import { getBeveragePrice, getBeverageServingUnit, getDishPrice } from '../utils/pricing';

interface RegionDetailPanelProps {
  region: RegionData;
  customProducts: StoredCustomProduct[];
  restaurants: Restaurant[];
  onSelectRestaurant: (restaurant: Restaurant) => void;
  onClearRegion: () => void;
  onOpenAddProduct: () => void;
  onDeleteCustomProduct: (id: string) => void;
}

export function RegionDetailPanel({
  region,
  customProducts,
  restaurants,
  onSelectRestaurant,
  onClearRegion,
  onOpenAddProduct,
  onDeleteCustomProduct,
}: RegionDetailPanelProps) {
  const [dishFilter, setDishFilter] = useState<string>('Tutti');
  const [imgError, setImgError] = useState(false);

  const allDishes: Dish[] = [...customProducts, ...region.dishes];

  const categories = [
    'Tutti',
    'Antipasto / Lievitato',
    'Latticini',
    'Primo',
    'Secondo',
    'Piatto Unico',
    'Dolce',
  ];

  const filteredDishes =
    dishFilter === 'Tutti'
      ? allDishes
      : allDishes.filter((d) => d.category === dishFilter);

  const getDishName = (id: string) =>
    allDishes.find((d) => d.id === id)?.name || id;

  const getRestaurantDishNames = (rest: Restaurant) => {
    const baseNames = rest.dishIds.map(getDishName);
    const customNames = customProducts
      .filter((p) => p.restaurantIds.length === 0 || p.restaurantIds.includes(rest.id))
      .map((p) => p.name);
    return [...new Set([...customNames, ...baseNames])];
  };

  return (
    <section
      id="scheda-regione"
      className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-sm"
      aria-labelledby="region-heading"
    >
      {/* Top region editorial header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch border-b border-stone-200">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 text-xs text-stone-500">
                <span
                  className="inline-block w-3 h-3 rounded-sm border border-stone-300"
                  style={{ backgroundColor: region.color }}
                  aria-hidden="true"
                />
                <span>{region.macroArea}</span>
                <span aria-hidden="true">·</span>
                <span>Capoluogo: {region.capital}</span>
                <span aria-hidden="true">·</span>
                <span>Filiera 100% Locale</span>
              </div>
              <button
                type="button"
                onClick={onClearRegion}
                className="text-xs font-medium text-stone-500 hover:text-[#1C1917] underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
              >
                Chiudi scheda
              </button>
            </div>

            <h2
              id="region-heading"
              className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917] mt-3"
            >
              {region.italianName}
            </h2>
            <p className="text-base text-stone-600 mt-2 max-w-2xl leading-relaxed">
              {region.culinaryMotto}. Ogni ricetta elencata prevede esclusivamente materie prime certificate dal territorio regionale.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-stone-200">
            <div className="flex flex-wrap items-center gap-6 text-sm text-stone-700 tabular-nums">
              <div>
                <span className="font-semibold text-[#1C1917]">{allDishes.length}</span>{' '}
                piatti e prodotti tipici
              </div>
              <div>
                <span className="font-semibold text-[#1C1917]">{region.beverages.length}</span>{' '}
                bevande e vini locali
              </div>
              <div>
                <span className="font-semibold text-[#1C1917]">{restaurants.length}</span>{' '}
                ristoranti aderenti
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenAddProduct}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1C1917] bg-[#F2EDE4] hover:bg-[#E7E0D5] border border-stone-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Inserisci Prodotto Tipico</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[220px] lg:min-h-full bg-stone-100">
          {!imgError ? (
            <img
              src={region.heroImage}
              alt={`Cucina tradizionale della regione ${region.italianName}`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover lg:absolute lg:inset-0"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-stone-100 text-stone-500">
              <UtensilsCrossed className="w-8 h-8 mb-2 opacity-60" />
              <span className="font-display text-lg text-[#1C1917]">{region.italianName}</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent pointer-events-none" />
          <p className="absolute bottom-3 left-4 right-4 text-xs text-white/95 font-medium">
            Tradizione gastronomica di {region.italianName} · Materie prime locali
          </p>
        </div>
      </div>

      {/* Main Content: Dishes + Local Ingredients | Beverages | Partner Restaurants */}
      <div className="p-6 sm:p-8 space-y-10">
        {/* 1. Piatti tipici e ingredienti solo locali */}
        <div>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-stone-200">
            <div>
              <p className="text-xs font-medium text-[#9E1B1B]">
                Ricettario Territoriale
              </p>
              <h3 className="font-display text-2xl font-semibold text-[#1C1917] mt-0.5">
                Piatti Tipici e Ingredienti Esclusivamente Locali
              </h3>
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#F2EDE4] rounded-lg overflow-x-auto">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setDishFilter(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    dishFilter === cat
                      ? 'bg-white text-[#1C1917] shadow-sm'
                      : 'text-stone-600 hover:text-[#1C1917]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {filteredDishes.length === 0 ? (
            <p className="py-8 text-sm text-stone-500">
              Nessun piatto presente per la portata selezionata in questa regione.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
              {filteredDishes.map((dish) => {
                const unitPrice = getDishPrice(dish);
                return (
                  <article
                    key={dish.id}
                    className="bg-[#FBF9F5] border border-stone-200 rounded-xl p-5 flex flex-col justify-between gap-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-semibold text-[#9E1B1B] truncate">
                            {dish.category}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{dish.season}</span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono font-semibold text-[#1C1917] tabular-nums">
                            €{unitPrice.toFixed(2).replace('.', ',')}
                          </span>
                          {dish.isCustom && (
                            <button
                              type="button"
                              onClick={() => onDeleteCustomProduct(dish.id)}
                              aria-label={`Rimuovi ${dish.name}`}
                              className="p-1 text-stone-400 hover:text-[#9E1B1B] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <h4 className="font-display text-xl font-semibold text-[#1C1917] mt-1.5 leading-snug">
                        {dish.name}
                      </h4>
                      <p className="text-sm text-stone-600 mt-2 leading-relaxed">
                        {dish.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-stone-200">
                      <p className="text-xs font-semibold text-[#1E4D2B] mb-2.5">
                        Ingredienti solo locali certificati:
                      </p>
                      <ul className="space-y-2">
                        {dish.localIngredients.map((ing, idx) => (
                          <li
                            key={`${dish.id}-ing-${idx}`}
                            className="text-xs text-stone-700 leading-snug"
                          >
                            <span className="font-semibold text-[#1C1917]">{ing.name}</span>
                            {ing.certification && (
                              <span className="text-stone-500"> ({ing.certification})</span>
                            )}
                            <span className="block text-stone-500 mt-0.5">
                              Provenienza: {ing.origin}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* 2. Bevande e Carta dei Vini Locali */}
        <div className="pt-2">
          <div className="pb-4 border-b border-stone-200">
            <p className="text-xs font-medium text-[#9E1B1B]">
              Carta dei Vini e Produzioni del Territorio
            </p>
            <h3 className="font-display text-2xl font-semibold text-[#1C1917] mt-0.5">
              Vini e Bevande Locali di {region.italianName}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
            {region.beverages.map((bev) => (
              <div
                key={bev.id}
                className="flex items-start justify-between gap-4 p-5 rounded-xl bg-[#FBF9F5] border border-stone-200"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-[#9E1B1B]/10 text-[#9E1B1B] flex items-center justify-center shrink-0">
                    <Wine className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-xs text-stone-500">
                      <span className="font-semibold text-stone-700">{bev.type}</span>
                      <span aria-hidden="true">·</span>
                      <span>{bev.producerArea}</span>
                    </div>
                    <h4 className="font-display text-lg font-semibold text-[#1C1917] mt-0.5">
                      {bev.name}
                    </h4>
                    <p className="text-sm text-stone-600 mt-1">{bev.pairingNote}</p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-mono text-sm font-semibold text-[#1C1917] tabular-nums block">
                    €{getBeveragePrice(bev).toFixed(2).replace('.', ',')}
                  </span>
                  <span className="text-[11px] text-stone-500">
                    {getBeverageServingUnit(bev)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Ristoranti Aderenti */}
        <div className="pt-2">
          <div className="pb-4 border-b border-stone-200 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-[#1E4D2B]">
                Ristoratori Aderenti al Progetto
              </p>
              <h3 className="font-display text-2xl font-semibold text-[#1C1917] mt-0.5">
                Ristoranti che Preparano Queste Pietanze
              </h3>
            </div>
            <p className="text-xs text-stone-500">
              Scegli un locale per aprire il percorso culturale, il preventivo dettagliato, bus/treni e noleggio auto
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            {restaurants.map((rest) => (
              <div
                key={rest.id}
                className="bg-white border border-stone-200 rounded-xl p-6 flex flex-col justify-between gap-5 hover:border-[#9E1B1B]/60 transition-colors"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
                    <span>
                      {rest.type} · {rest.town} ({rest.province}) · Fascia {rest.priceRange}
                    </span>
                    <span className="font-semibold text-[#1E4D2B]">{rest.partnerTier}</span>
                  </div>

                  <h4 className="font-display text-2xl font-semibold text-[#1C1917] mt-1.5">
                    {rest.name}
                  </h4>

                  <p className="text-sm text-stone-600 mt-2 leading-relaxed">
                    {rest.specialtyNote}
                  </p>

                  <div className="mt-4 space-y-1.5 text-xs text-stone-600">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" aria-hidden="true" />
                      <span>{rest.address}</span>
                    </div>
                    <div className="flex items-center gap-2 tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-stone-400 shrink-0" aria-hidden="true" />
                      <span>Orari: {rest.hours}</span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-stone-200">
                    <p className="text-xs font-semibold text-[#1C1917] mb-1.5">
                      Piatti regionali serviti in questo locale:
                    </p>
                    <p className="text-xs text-stone-600 leading-relaxed">
                      {getRestaurantDishNames(rest).join(' · ')}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-stone-200 flex items-center justify-between gap-4">
                  <div className="text-xs text-stone-500 truncate">
                    Percorso: <span className="font-medium text-stone-700">{rest.culturalTrailTitle}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectRestaurant(rest)}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#9E1B1B] hover:bg-[#7F1D1D] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Scegli Locale</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
