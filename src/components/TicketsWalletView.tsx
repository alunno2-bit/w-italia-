import { useState } from 'react';
import { Bus, Car, FileText, Ticket, TrainFront, Utensils } from 'lucide-react';
import type { ConfirmedTicket, SavedQuote } from '../types';

interface TicketsWalletViewProps {
  tickets: ConfirmedTicket[];
  quotes: SavedQuote[];
  onExploreMap: () => void;
}

export function TicketsWalletView({
  tickets,
  quotes,
  onExploreMap,
}: TicketsWalletViewProps) {
  const [tab, setTab] = useState<'tickets' | 'quotes'>(
    quotes.length > 0 && tickets.length === 0 ? 'quotes' : 'tickets'
  );

  return (
    <section className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <p className="text-xs font-medium text-[#9E1B1B]">
            Portafoglio Viaggi e Preventivi Salvati sul Server
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917] mt-1">
            Biglietti, Noleggi e Preventivi Ristoranti
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-[#F2EDE4] rounded-lg">
            <button
              type="button"
              onClick={() => setTab('tickets')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer tabular-nums whitespace-nowrap shrink-0 ${
                tab === 'tickets'
                  ? 'bg-white text-[#1C1917] shadow-sm'
                  : 'text-stone-600 hover:text-[#1C1917]'
              }`}
            >
              Biglietti e Corse ({tickets.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('quotes')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer tabular-nums whitespace-nowrap shrink-0 ${
                tab === 'quotes'
                  ? 'bg-white text-[#1C1917] shadow-sm'
                  : 'text-stone-600 hover:text-[#1C1917]'
              }`}
            >
              Preventivi Richiesti ({quotes.length})
            </button>
          </div>

          <button
            type="button"
            onClick={onExploreMap}
            className="px-4 py-2 text-xs sm:text-sm font-semibold text-[#1C1917] bg-white border border-stone-300 hover:bg-stone-100 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
          >
            Torna alla Mappa Regioni
          </button>
        </div>
      </div>

      {tab === 'tickets' ? (
        tickets.length === 0 ? (
          <div className="bg-white border border-stone-200 rounded-2xl p-10 text-center space-y-3">
            <Ticket className="w-8 h-8 text-stone-400 mx-auto" />
            <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
              Nessun biglietto emesso finora
            </h2>
            <p className="text-sm text-stone-600 max-w-md mx-auto">
              Seleziona una regione sulla penisola, scegli un ristorante aderente e prenota la tua corsa in treno, bus o l’auto a noleggio.
            </p>
            <button
              type="button"
              onClick={onExploreMap}
              className="mt-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#9E1B1B] hover:bg-[#7F1D1D] rounded-lg cursor-pointer"
            >
              Esplora l’Italia
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {tickets.map((ticket) => (
              <div
                key={ticket.bookingCode}
                className="bg-white border border-stone-200 rounded-2xl p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-200">
                  <div>
                    <span className="text-xs text-stone-500">Codice Titolo di Viaggio</span>
                    <p className="font-mono text-lg font-semibold text-[#1C1917] tabular-nums">
                      {ticket.bookingCode}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-stone-500 block">
                      Intestatario: {ticket.customerName}
                    </span>
                    <span className="font-mono text-sm font-semibold text-[#1E4D2B] tabular-nums">
                      Confermato · €{ticket.totalPaid.toFixed(2).replace('.', ',')}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {ticket.items.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-xl bg-[#FBF9F5] border border-stone-200 flex items-start gap-3"
                    >
                      <div className="w-9 h-9 rounded-lg bg-white border border-stone-200 flex items-center justify-center shrink-0 text-[#9E1B1B]">
                        {item.type === 'car' ? (
                          <Car className="w-4 h-4" />
                        ) : item.type === 'table' ? (
                          <Utensils className="w-4 h-4" />
                        ) : item.title.startsWith('Bus') ? (
                          <Bus className="w-4 h-4" />
                        ) : (
                          <TrainFront className="w-4 h-4" />
                        )}
                      </div>
                      <div>
                        <p className="text-xs text-stone-500">
                          {item.regionName} · {item.restaurantName}
                        </p>
                        <p className="font-semibold text-sm text-[#1C1917] mt-0.5">
                          {item.title}
                        </p>
                        <p className="text-xs text-stone-600 mt-0.5">{item.subtitle}</p>
                        <p className="text-xs text-stone-500 mt-1 tabular-nums">
                          {item.date} · {item.timeOrDuration} · {item.quantityLabel}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )
      ) : quotes.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-2xl p-10 text-center space-y-3">
          <FileText className="w-8 h-8 text-stone-400 mx-auto" />
          <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
            Nessun preventivo richiesto finora
          </h2>
          <p className="text-sm text-stone-600 max-w-md mx-auto">
            Apri un ristorante aderente per calcolare e inviare al backend un preventivo completo con piatti tipici, carta dei vini locali, acqua e coperto.
          </p>
          <button
            type="button"
            onClick={onExploreMap}
            className="mt-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#9E1B1B] hover:bg-[#7F1D1D] rounded-lg cursor-pointer"
          >
            Scegli una Regione
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {quotes.map((q) => (
            <div
              key={q.quoteCode}
              className="bg-white border border-stone-200 rounded-2xl p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-200">
                <div>
                  <span className="text-xs text-stone-500">
                    {q.regionName} · {q.restaurantName}
                  </span>
                  <p className="font-mono text-lg font-semibold text-[#1C1917] tabular-nums">
                    {q.quoteCode} · {q.status}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-stone-500 block tabular-nums">
                    {q.customerName} · {q.eventDate} ore {q.eventTime} ({q.guests} coperti)
                  </span>
                  <span className="font-mono text-lg font-semibold text-[#9E1B1B] tabular-nums">
                    Totale €{q.totalAmount.toFixed(2).replace('.', ',')}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-[#FBF9F5] border border-stone-200 space-y-2">
                  <p className="font-semibold text-[#1C1917]">Piatti e Prodotti Tipici</p>
                  {q.dishItems.map((d) => (
                    <div key={`${q.quoteCode}-d-${d.id}`} className="flex justify-between gap-2 text-stone-700">
                      <span>
                        {d.quantity}× {d.name}
                      </span>
                      <span className="font-mono tabular-nums">
                        €{d.lineTotal.toFixed(2).replace('.', ',')}
                      </span>
                    </div>
                  ))}
                  {q.wineItems.length > 0 && (
                    <>
                      <p className="font-semibold text-[#1C1917] pt-2 border-t border-stone-200">
                        Carta dei Vini Locali
                      </p>
                      {q.wineItems.map((w) => (
                        <div key={`${q.quoteCode}-w-${w.id}`} className="flex justify-between gap-2 text-stone-700">
                          <span>
                            {w.quantity}× {w.name} ({w.detail})
                          </span>
                          <span className="font-mono tabular-nums">
                            €{w.lineTotal.toFixed(2).replace('.', ',')}
                          </span>
                        </div>
                      ))}
                    </>
                  )}
                </div>

                <div className="p-4 rounded-xl bg-[#FBF9F5] border border-stone-200 space-y-2">
                  <p className="font-semibold text-[#1C1917]">Servizio, Acqua e Coperto</p>
                  <div className="flex justify-between text-stone-700">
                    <span>
                      Acqua ({q.waterType} · {q.waterBottles} bott.)
                    </span>
                    <span className="font-mono tabular-nums">
                      €{q.waterTotal.toFixed(2).replace('.', ',')}
                    </span>
                  </div>
                  <div className="flex justify-between text-stone-700">
                    <span>
                      Coperto ({q.guests} × €{q.copertoUnitPrice.toFixed(2).replace('.', ',')})
                    </span>
                    <span className="font-mono tabular-nums">
                      €{q.copertoTotal.toFixed(2).replace('.', ',')}
                    </span>
                  </div>
                  {q.notes && (
                    <p className="text-stone-600 pt-2 border-t border-stone-200">
                      Note: {q.notes}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
