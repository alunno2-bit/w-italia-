import { useState, type FormEvent } from 'react';
import { CheckCircle2, CreditCard, Trash2, X } from 'lucide-react';
import type { BookingItem, ConfirmedTicket } from '../types';

interface BookingCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: BookingItem[];
  onRemoveItem: (id: string) => void;
  onCompletePayment: (
    customerName: string,
    customerEmail: string,
    paymentMethod: string
  ) => ConfirmedTicket;
}

export function BookingCheckoutModal({
  isOpen,
  onClose,
  items,
  onRemoveItem,
  onCompletePayment,
}: BookingCheckoutModalProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Carta di Credito / Debito');
  const [cardLast4, setCardLast4] = useState('4242');
  const [cardExpiry, setCardExpiry] = useState('09/29');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedTicket, setConfirmedTicket] = useState<ConfirmedTicket | null>(null);

  if (!isOpen) return null;

  const totalAmount = items.reduce((sum, item) => sum + item.totalPrice, 0);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerEmail.includes('@')) {
      setErrorMsg('Inserisci nome completo e un indirizzo email valido per ricevere i biglietti.');
      return;
    }
    setErrorMsg('');
    const ticket = onCompletePayment(
      customerName.trim(),
      customerEmail.trim(),
      paymentMethod === 'Carta di Credito / Debito'
        ? `${paymentMethod} (•••• ${cardLast4.slice(-4) || '4242'})`
        : paymentMethod
    );
    setConfirmedTicket(ticket);
  };

  const handleResetAndClose = () => {
    setConfirmedTicket(null);
    setErrorMsg('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-title"
    >
      <div className="bg-white border border-stone-200 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="sticky top-0 bg-white border-b border-stone-200 px-6 py-4 flex items-center justify-between gap-4 z-10">
          <h2 id="checkout-title" className="font-display text-2xl font-semibold text-[#1C1917]">
            {confirmedTicket
              ? 'Prenotazione e Pagamento Confermati'
              : 'Riepilogo Corse, Noleggio Auto e Pagamento'}
          </h2>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Chiudi finestra"
            className="p-2 rounded-lg text-stone-500 hover:bg-stone-100 hover:text-[#1C1917] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {confirmedTicket ? (
            <div className="space-y-6">
              <div className="p-5 rounded-xl bg-[#1E4D2B]/5 border border-[#1E4D2B]/25 flex items-start gap-4">
                <CheckCircle2 className="w-6 h-6 text-[#1E4D2B] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#1C1917]">
                    Biglietti e voucher emessi con successo
                  </p>
                  <p className="text-sm text-stone-600 mt-1">
                    Codice prenotazione:{' '}
                    <span className="font-mono font-semibold text-[#1C1917]">
                      {confirmedTicket.bookingCode}
                    </span>
                    . Riepilogo inviato a {confirmedTicket.customerEmail}.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {confirmedTicket.items.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl bg-[#FBF9F5] border border-stone-200 flex items-start justify-between gap-4"
                  >
                    <div>
                      <p className="font-semibold text-sm text-[#1C1917]">{item.title}</p>
                      <p className="text-xs text-stone-600 mt-0.5">{item.subtitle}</p>
                      <p className="text-xs text-stone-500 mt-1 tabular-nums">
                        {item.date} · {item.timeOrDuration} · {item.quantityLabel}
                      </p>
                    </div>
                    <span className="font-mono text-sm font-semibold text-[#1C1917] tabular-nums shrink-0">
                      {item.totalPrice === 0
                        ? 'Incluso'
                        : `€${item.totalPrice.toFixed(2).replace('.', ',')}`}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-stone-200 flex items-center justify-between">
                <div className="text-xs text-stone-500">
                  Pagato con {confirmedTicket.paymentMethod}
                </div>
                <div className="font-mono text-lg font-semibold text-[#1C1917] tabular-nums">
                  Totale pagato: €{confirmedTicket.totalPaid.toFixed(2).replace('.', ',')}
                </div>
              </div>

              <button
                type="button"
                onClick={handleResetAndClose}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#1C1917] hover:bg-stone-800 rounded-lg transition-colors cursor-pointer"
              >
                Torna all’Itinerario
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="font-display text-xl text-[#1C1917]">
                Nessuna corsa o auto selezionata
              </p>
              <p className="text-sm text-stone-600 max-w-md mx-auto">
                Scegli una regione sulla mappa, seleziona un ristorante aderente e aggiungi corse in treno, bus o noleggio auto.
              </p>
              <button
                type="button"
                onClick={handleResetAndClose}
                className="mt-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#9E1B1B] hover:bg-[#7F1D1D] rounded-lg cursor-pointer"
              >
                Esplora le Regioni
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Itemized bookings */}
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl bg-[#FBF9F5] border border-stone-200 flex items-start justify-between gap-4"
                  >
                    <div>
                      <p className="text-xs text-stone-500">
                        {item.regionName} · {item.restaurantName}
                      </p>
                      <p className="font-semibold text-sm text-[#1C1917] mt-0.5">{item.title}</p>
                      <p className="text-xs text-stone-600 mt-0.5">{item.subtitle}</p>
                      <p className="text-xs text-stone-500 mt-1 tabular-nums">
                        {item.date} · {item.timeOrDuration} · {item.quantityLabel}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono text-sm font-semibold text-[#1C1917] tabular-nums">
                        {item.totalPrice === 0
                          ? 'Gratuito'
                          : `€${item.totalPrice.toFixed(2).replace('.', ',')}`}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        aria-label={`Rimuovi ${item.title}`}
                        className="p-1.5 text-stone-400 hover:text-[#9E1B1B] rounded-md cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Passenger & Payment details */}
              <div className="pt-4 border-t border-stone-200 space-y-4">
                <h3 className="font-display text-lg font-semibold text-[#1C1917]">
                  Dati Passeggero / Conducente e Pagamento
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="text-xs font-medium text-stone-600">Nome e Cognome *</span>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Es. Marco Bellini"
                      className="mt-1 w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E1B1B]"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-medium text-stone-600">Email per i biglietti *</span>
                    <input
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="marco.bellini@esempio.it"
                      className="mt-1 w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E1B1B]"
                    />
                  </label>
                </div>

                <div>
                  <span className="text-xs font-medium text-stone-600 block mb-2">
                    Metodo di pagamento
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {['Carta di Credito / Debito', 'Satispay', 'Apple / Google Pay'].map(
                      (method) => (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setPaymentMethod(method)}
                          className={`px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors cursor-pointer ${
                            paymentMethod === method
                              ? 'border-[#9E1B1B] bg-[#9E1B1B]/5 text-[#9E1B1B]'
                              : 'border-stone-300 bg-white text-stone-700 hover:border-stone-400'
                          }`}
                        >
                          {method}
                        </button>
                      )
                    )}
                  </div>
                </div>

                {paymentMethod === 'Carta di Credito / Debito' && (
                  <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-[#FBF9F5] border border-stone-200">
                    <label className="block col-span-2 sm:col-span-1">
                      <span className="text-xs font-medium text-stone-600">
                        Ultime 4 cifre carta (Simulazione)
                      </span>
                      <div className="relative mt-1">
                        <CreditCard className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                        <input
                          type="text"
                          maxLength={4}
                          value={cardLast4}
                          onChange={(e) => setCardLast4(e.target.value.replace(/\D/g, ''))}
                          className="w-full pl-9 pr-3 py-2 text-sm font-mono bg-white border border-stone-300 rounded-lg tabular-nums"
                        />
                      </div>
                    </label>
                    <label className="block col-span-2 sm:col-span-1">
                      <span className="text-xs font-medium text-stone-600">Scadenza</span>
                      <input
                        type="text"
                        maxLength={5}
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="mt-1 w-full px-3 py-2 text-sm font-mono bg-white border border-stone-300 rounded-lg tabular-nums"
                      />
                    </label>
                  </div>
                )}

                {errorMsg && (
                  <p className="text-xs font-medium text-[#9E1B1B]" role="alert">
                    {errorMsg}
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <span className="text-xs text-stone-500 block">Totale da pagare</span>
                  <span className="font-mono text-2xl font-semibold text-[#1C1917] tabular-nums">
                    €{totalAmount.toFixed(2).replace('.', ',')}
                  </span>
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto px-6 py-3 text-sm font-semibold text-white bg-[#9E1B1B] hover:bg-[#7F1D1D] rounded-lg transition-colors cursor-pointer"
                >
                  {totalAmount === 0
                    ? 'Conferma Prenotazione Tavolo'
                    : `Conferma e Paga €${totalAmount.toFixed(2).replace('.', ',')}`}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
