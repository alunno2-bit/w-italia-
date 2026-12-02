import { useState, type FormEvent } from 'react';
import { CheckCircle2, Droplets, FileText, Utensils, Wine } from 'lucide-react';
import type {
  Dish,
  QuoteRequestPayload,
  RegionData,
  Restaurant,
  SavedQuote,
} from '../types';
import {
  getBeveragePrice,
  getBeverageServingUnit,
  getCopertoPrice,
  getDishPrice,
  getWaterBottlePrice,
} from '../utils/pricing';

interface QuoteRequestSectionProps {
  restaurant: Restaurant;
  region: RegionData;
  availableDishes: Dish[];
  onQuoteCreated: (quote: SavedQuote) => void;
}

export function QuoteRequestSection({
  restaurant,
  region,
  availableDishes,
  onQuoteCreated,
}: QuoteRequestSectionProps) {
  const [guests, setGuests] = useState<number>(4);
  const [eventDate, setEventDate] = useState<string>('2026-12-12');
  const [eventTime, setEventTime] = useState<string>('20:00');
  const [dishQuantities, setDishQuantities] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    if (availableDishes[0]) initial[availableDishes[0].id] = 2;
    return initial;
  });
  const [wineQuantities, setWineQuantities] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    if (region.beverages[0]) initial[region.beverages[0].id] = 1;
    return initial;
  });
  const [waterBottles, setWaterBottles] = useState<number>(2);
  const [waterType, setWaterType] = useState<QuoteRequestPayload['waterType']>(
    'Mista Naturale e Frizzante'
  );
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [savedQuote, setSavedQuote] = useState<SavedQuote | null>(null);

  const copertoUnitPrice = getCopertoPrice(restaurant);
  const waterUnitPrice = getWaterBottlePrice(restaurant);

  const selectedDishLines = availableDishes
    .map((dish) => {
      const qty = dishQuantities[dish.id] || 0;
      const unitPrice = getDishPrice(dish);
      return {
        id: dish.id,
        name: dish.name,
        unitPrice,
        quantity: qty,
        lineTotal: unitPrice * qty,
      };
    })
    .filter((d) => d.quantity > 0);

  const selectedWineLines = region.beverages
    .map((bev) => {
      const qty = wineQuantities[bev.id] || 0;
      const unitPrice = getBeveragePrice(bev);
      const servingUnit = getBeverageServingUnit(bev);
      return {
        id: bev.id,
        name: bev.name,
        servingUnit,
        unitPrice,
        quantity: qty,
        lineTotal: unitPrice * qty,
      };
    })
    .filter((w) => w.quantity > 0);

  const dishesTotal = selectedDishLines.reduce((sum, d) => sum + d.lineTotal, 0);
  const winesTotal = selectedWineLines.reduce((sum, w) => sum + w.lineTotal, 0);
  const waterTotal = waterBottles * waterUnitPrice;
  const copertoTotal = guests * copertoUnitPrice;
  const grandTotal = dishesTotal + winesTotal + waterTotal + copertoTotal;

  const setDishQty = (id: string, next: number) => {
    setDishQuantities((prev) => ({ ...prev, [id]: Math.max(0, Math.min(100, next)) }));
  };

  const setWineQty = (id: string, next: number) => {
    setWineQuantities((prev) => ({ ...prev, [id]: Math.max(0, Math.min(50, next)) }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (selectedDishLines.length === 0 && selectedWineLines.length === 0) {
      setErrorMsg('Seleziona almeno un piatto tipico o una voce dalla carta dei vini locali.');
      return;
    }

    const payload: QuoteRequestPayload = {
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      regionId: region.id,
      regionName: region.italianName,
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      customerPhone: customerPhone.trim(),
      eventDate,
      eventTime,
      guests,
      copertoUnitPrice,
      waterBottles,
      waterUnitPrice,
      waterType,
      dishItems: selectedDishLines.map(({ id, name, unitPrice, quantity }) => ({
        id,
        name,
        unitPrice,
        quantity,
      })),
      wineItems: selectedWineLines.map(({ id, name, servingUnit, unitPrice, quantity }) => ({
        id,
        name,
        servingUnit,
        unitPrice,
        quantity,
      })),
      notes: notes.trim(),
    };

    setSubmitting(true);
    try {
      const response = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as { quote?: SavedQuote; error?: string };
      if (!response.ok || !data.quote) {
        setErrorMsg(data.error || 'Impossibile inviare il preventivo.');
        return;
      }
      setSavedQuote(data.quote);
      onQuoteCreated(data.quote);
    } catch {
      setErrorMsg('Errore di connessione al backend preventivi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="preventivo-locale"
      className="bg-white border border-stone-200 rounded-2xl p-6 sm:p-8 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-stone-200">
        <div>
          <p className="text-xs font-medium text-[#9E1B1B]">
            Preventivo Trasparente · {restaurant.name}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917] mt-1">
            Richiedi Preventivo Completo (Piatti, Carta Vini, Acqua e Coperto)
          </h2>
        </div>
        <div className="text-xs text-stone-600 tabular-nums">
          Coperto locale: <span className="font-semibold text-[#1C1917]">€{copertoUnitPrice.toFixed(2).replace('.', ',')}</span> / persona · Acqua: <span className="font-semibold text-[#1C1917]">€{waterUnitPrice.toFixed(2).replace('.', ',')}</span> / bottiglia
        </div>
      </div>

      {savedQuote ? (
        <div className="space-y-6">
          <div className="p-5 rounded-xl bg-[#1E4D2B]/5 border border-[#1E4D2B]/25 flex items-start gap-4">
            <CheckCircle2 className="w-6 h-6 text-[#1E4D2B] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#1C1917]">
                Preventivo registrato sul server e inviato a {restaurant.name}
              </p>
              <p className="text-sm text-stone-600 mt-1">
                Codice preventivo:{' '}
                <span className="font-mono font-semibold text-[#1C1917]">
                  {savedQuote.quoteCode}
                </span>{' '}
                · Riceverai conferma definitiva su {savedQuote.customerEmail}.
              </p>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-[#FBF9F5] border border-stone-200 space-y-3 text-sm">
            <div className="flex justify-between font-medium text-[#1C1917]">
              <span>Piatti e Prodotti Tipici ({savedQuote.dishItems.length} voci)</span>
              <span className="font-mono tabular-nums">
                €{savedQuote.dishesTotal.toFixed(2).replace('.', ',')}
              </span>
            </div>
            <div className="flex justify-between font-medium text-[#1C1917]">
              <span>Carta dei Vini Locali e Bevande ({savedQuote.wineItems.length} voci)</span>
              <span className="font-mono tabular-nums">
                €{savedQuote.winesTotal.toFixed(2).replace('.', ',')}
              </span>
            </div>
            <div className="flex justify-between text-stone-700">
              <span>
                Acqua ({savedQuote.waterType} · {savedQuote.waterBottles} bottiglie)
              </span>
              <span className="font-mono tabular-nums">
                €{savedQuote.waterTotal.toFixed(2).replace('.', ',')}
              </span>
            </div>
            <div className="flex justify-between text-stone-700">
              <span>
                Coperto ({savedQuote.guests} coperti × €{savedQuote.copertoUnitPrice.toFixed(2).replace('.', ',')})
              </span>
              <span className="font-mono tabular-nums">
                €{savedQuote.copertoTotal.toFixed(2).replace('.', ',')}
              </span>
            </div>
            <div className="pt-3 border-t border-stone-200 flex justify-between text-base font-semibold text-[#1C1917]">
              <span>Totale Preventivo</span>
              <span className="font-mono tabular-nums">
                €{savedQuote.totalAmount.toFixed(2).replace('.', ',')}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSavedQuote(null)}
            className="px-4 py-2 text-xs sm:text-sm font-semibold text-[#1C1917] bg-[#F2EDE4] hover:bg-[#E7E0D5] rounded-lg cursor-pointer"
          >
            Compila un altro preventivo
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 cols: Item selectors (Dishes, Local Wine List, Water & Coperto) */}
          <div className="lg:col-span-7 space-y-6">
            {/* 1. Piatti e prodotti tipici */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#1C1917]">
                <Utensils className="w-4 h-4 text-[#9E1B1B]" aria-hidden="true" />
                <span>01. Piatti Tipici e Prodotti del Locale</span>
              </div>

              <div className="space-y-2">
                {availableDishes.map((dish) => {
                  const unitPrice = getDishPrice(dish);
                  const qty = dishQuantities[dish.id] || 0;
                  return (
                    <div
                      key={dish.id}
                      className="p-3.5 rounded-xl bg-[#FBF9F5] border border-stone-200 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#1C1917] truncate">
                          {dish.name}
                        </p>
                        <p className="text-xs text-stone-500 tabular-nums">
                          {dish.category} · €{unitPrice.toFixed(2).replace('.', ',')} a porzione
                        </p>
                      </div>
                      <div className="flex items-center gap-2 bg-white border border-stone-300 rounded-lg px-2 py-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setDishQty(dish.id, qty - 1)}
                          aria-label={`Riduci porzioni di ${dish.name}`}
                          className="w-6 h-6 rounded hover:bg-stone-100 text-sm font-semibold cursor-pointer"
                        >
                          -
                        </button>
                        <span className="w-6 text-center font-mono text-xs font-semibold tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => setDishQty(dish.id, qty + 1)}
                          aria-label={`Aumenta porzioni di ${dish.name}`}
                          className="w-6 h-6 rounded hover:bg-stone-100 text-sm font-semibold cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 2. Carta dei Vini Locali */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#1C1917]">
                <Wine className="w-4 h-4 text-[#9E1B1B]" aria-hidden="true" />
                <span>02. Carta dei Vini Locali e Bevande del Territorio</span>
              </div>

              <div className="space-y-2">
                {region.beverages.map((bev) => {
                  const unitPrice = getBeveragePrice(bev);
                  const unitLabel = getBeverageServingUnit(bev);
                  const qty = wineQuantities[bev.id] || 0;
                  return (
                    <div
                      key={bev.id}
                      className="p-3.5 rounded-xl bg-[#FBF9F5] border border-stone-200 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#1C1917] truncate">
                          {bev.name}
                        </p>
                        <p className="text-xs text-stone-500 tabular-nums">
                          {bev.type} · {unitLabel} · €{unitPrice.toFixed(2).replace('.', ',')}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 bg-white border border-stone-300 rounded-lg px-2 py-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setWineQty(bev.id, qty - 1)}
                          aria-label={`Riduci quantità di ${bev.name}`}
                          className="w-6 h-6 rounded hover:bg-stone-100 text-sm font-semibold cursor-pointer"
                        >
                          -
                        </button>
                        <span className="w-6 text-center font-mono text-xs font-semibold tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => setWineQty(bev.id, qty + 1)}
                          aria-label={`Aumenta quantità di ${bev.name}`}
                          className="w-6 h-6 rounded hover:bg-stone-100 text-sm font-semibold cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3. Acqua e Coperto */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#1C1917]">
                <Droplets className="w-4 h-4 text-[#1E4D2B]" aria-hidden="true" />
                <span>03. Acqua Minerale Locale e Servizio Coperto</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-[#FBF9F5] border border-stone-200">
                <label className="block">
                  <span className="text-xs font-medium text-stone-600">Numero Coperti</span>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    value={guests}
                    onChange={(e) => setGuests(Math.max(1, Math.min(200, Number(e.target.value) || 1)))}
                    className="mt-1 w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-stone-300 rounded-lg"
                  />
                  <span className="text-[11px] text-stone-500 mt-1 block tabular-nums">
                    €{copertoUnitPrice.toFixed(2).replace('.', ',')} × {guests} = €{copertoTotal.toFixed(2).replace('.', ',')}
                  </span>
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-stone-600">Bottiglie Acqua (75cl)</span>
                  <input
                    type="number"
                    min={0}
                    max={200}
                    value={waterBottles}
                    onChange={(e) =>
                      setWaterBottles(Math.max(0, Math.min(200, Number(e.target.value) || 0)))
                    }
                    className="mt-1 w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-stone-300 rounded-lg"
                  />
                  <span className="text-[11px] text-stone-500 mt-1 block tabular-nums">
                    €{waterUnitPrice.toFixed(2).replace('.', ',')} × {waterBottles} = €{waterTotal.toFixed(2).replace('.', ',')}
                  </span>
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-stone-600">Tipologia Acqua</span>
                  <select
                    value={waterType}
                    onChange={(e) =>
                      setWaterType(e.target.value as QuoteRequestPayload['waterType'])
                    }
                    className="mt-1 w-full px-2.5 py-2 text-xs bg-white border border-stone-300 rounded-lg"
                  >
                    <option value="Naturale Locale">Naturale Locale</option>
                    <option value="Frizzante Locale">Frizzante Locale</option>
                    <option value="Mista Naturale e Frizzante">Mista Naturale e Frizzante</option>
                  </select>
                </label>
              </div>
            </div>
          </div>

          {/* Right 5 cols: Live Breakdown + Customer Contact Form */}
          <div className="lg:col-span-5 bg-[#FBF9F5] border border-stone-200 rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-stone-200">
              <FileText className="w-4 h-4 text-[#9E1B1B]" aria-hidden="true" />
              <h3 className="font-display text-lg font-semibold text-[#1C1917]">
                Distinta Costi Preventivo
              </h3>
            </div>

            <div className="space-y-2.5 text-xs">
              {selectedDishLines.map((d) => (
                <div key={`sum-d-${d.id}`} className="flex justify-between gap-2 text-stone-700">
                  <span className="truncate">
                    {d.quantity}× {d.name}
                  </span>
                  <span className="font-mono tabular-nums shrink-0">
                    €{d.lineTotal.toFixed(2).replace('.', ',')}
                  </span>
                </div>
              ))}
              {selectedWineLines.map((w) => (
                <div key={`sum-w-${w.id}`} className="flex justify-between gap-2 text-stone-700">
                  <span className="truncate">
                    {w.quantity}× {w.name} ({w.servingUnit})
                  </span>
                  <span className="font-mono tabular-nums shrink-0">
                    €{w.lineTotal.toFixed(2).replace('.', ',')}
                  </span>
                </div>
              ))}
              <div className="flex justify-between gap-2 text-stone-700 pt-1 border-t border-stone-200/80">
                <span>
                  Acqua ({waterType} · {waterBottles} bott.)
                </span>
                <span className="font-mono tabular-nums shrink-0">
                  €{waterTotal.toFixed(2).replace('.', ',')}
                </span>
              </div>
              <div className="flex justify-between gap-2 text-stone-700">
                <span>
                  Coperto ({guests} coperti × €{copertoUnitPrice.toFixed(2).replace('.', ',')})
                </span>
                <span className="font-mono tabular-nums shrink-0">
                  €{copertoTotal.toFixed(2).replace('.', ',')}
                </span>
              </div>
              <div className="flex justify-between items-baseline pt-3 border-t border-stone-300 text-sm font-semibold text-[#1C1917]">
                <span>Totale Stimato Preventivo</span>
                <span className="font-mono text-xl tabular-nums text-[#9E1B1B]">
                  €{grandTotal.toFixed(2).replace('.', ',')}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-stone-200 space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="text-[11px] font-medium text-stone-600">Data *</span>
                  <input
                    type="date"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="mt-1 w-full px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded-lg tabular-nums"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-medium text-stone-600">Orario *</span>
                  <input
                    type="time"
                    required
                    value={eventTime}
                    onChange={(e) => setEventTime(e.target.value)}
                    className="mt-1 w-full px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded-lg tabular-nums"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-[11px] font-medium text-stone-600">Nome e Cognome *</span>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Es. Giulia Lombardi"
                  className="mt-1 w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="text-[11px] font-medium text-stone-600">Email *</span>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="giulia@esempio.it"
                    className="mt-1 w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-medium text-stone-600">Telefono</span>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+39 333 ..."
                    className="mt-1 w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-[11px] font-medium text-stone-600">
                  Note, intolleranze o richieste sulla carta vini
                </span>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Es. Tavolo all'aperto o selezione di vini biodinamici pugliesi..."
                  className="mt-1 w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg"
                />
              </label>
            </div>

            {errorMsg && (
              <p className="text-xs font-medium text-[#9E1B1B]" role="alert">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#9E1B1B] hover:bg-[#7F1D1D] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {submitting ? 'Invio preventivo al locale...' : 'Richiedi Preventivo Completo'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
