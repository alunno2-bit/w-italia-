import { useState } from 'react';
import {
  ArrowLeft,
  Bus,
  Calendar,
  Car,
  Check,
  Clock,
  Landmark,
  MapPin,
  Phone,
  TrainFront,
  Users,
  Wine,
} from 'lucide-react';
import type {
  BookingItem,
  CarRentalOption,
  Dish,
  RegionData,
  Restaurant,
  SavedQuote,
  StoredCustomProduct,
  TransitOption,
} from '../types';
import { getBeveragePrice, getBeverageServingUnit, getDishPrice } from '../utils/pricing';
import { QuoteRequestSection } from './QuoteRequestSection';

const IMG_CULTURAL_TRAIL = '/src/assets/images/cultural_borgo_trail_1796208668720.jpg';

interface RestaurantExperienceViewProps {
  restaurant: Restaurant;
  region: RegionData;
  customProducts: StoredCustomProduct[];
  onBack: () => void;
  onAddBookingItem: (item: BookingItem, openCheckoutNow?: boolean) => void;
  onQuoteCreated: (quote: SavedQuote) => void;
}

export function RestaurantExperienceView({
  restaurant,
  region,
  customProducts,
  onBack,
  onAddBookingItem,
  onQuoteCreated,
}: RestaurantExperienceViewProps) {
  const [transitModeFilter, setTransitModeFilter] = useState<'Tutti' | 'Treno' | 'Bus'>('Tutti');
  const [travelDate, setTravelDate] = useState<string>('2026-12-12');
  const [selectedDepartures, setSelectedDepartures] = useState<Record<string, string>>({});
  const [passengersMap, setPassengersMap] = useState<Record<string, number>>({});

  const [carPickupDate, setCarPickupDate] = useState<string>('2026-12-12');
  const [carDaysMap, setCarDaysMap] = useState<Record<string, number>>({});
  const [carInsuranceMap, setCarInsuranceMap] = useState<Record<string, boolean>>({});

  const [tableDate, setTableDate] = useState<string>('2026-12-12');
  const [tableTime, setTableTime] = useState<string>('20:00');
  const [tableGuests, setTableGuests] = useState<number>(2);
  const [addedFeedbackId, setAddedFeedbackId] = useState<string | null>(null);
  const [trailImgError, setTrailImgError] = useState(false);

  const customForRestaurant = customProducts.filter(
    (p) =>
      p.regionId === region.id &&
      (p.restaurantIds.length === 0 || p.restaurantIds.includes(restaurant.id))
  );
  const baseDishes = region.dishes.filter((d) => restaurant.dishIds.includes(d.id));
  const dishesPrepared: Dish[] = [...customForRestaurant, ...baseDishes];

  const filteredTransit =
    transitModeFilter === 'Tutti'
      ? restaurant.transitOptions
      : restaurant.transitOptions.filter((t) => t.mode === transitModeFilter);

  const triggerFeedback = (id: string) => {
    setAddedFeedbackId(id);
    window.setTimeout(() => {
      setAddedFeedbackId((prev) => (prev === id ? null : prev));
    }, 2200);
  };

  const handleBookTransit = (option: TransitOption, openCheckout: boolean) => {
    const chosenTime = selectedDepartures[option.id] || option.departures[0];
    const pax = passengersMap[option.id] || 1;
    const total = Number((option.price * pax).toFixed(2));

    const item: BookingItem = {
      id: `transit-${option.id}-${chosenTime}-${Date.now()}`,
      type: 'transit',
      title: `${option.mode} ${option.operator} · ${option.lineCode}`,
      subtitle: `${option.from} → ${option.to} (${option.duration})`,
      restaurantName: restaurant.name,
      regionName: region.italianName,
      date: travelDate,
      timeOrDuration: `Partenza ore ${chosenTime}`,
      quantityLabel: `${pax} ${pax === 1 ? 'passeggero' : 'passeggeri'}`,
      unitPrice: option.price,
      totalPrice: total,
    };

    onAddBookingItem(item, openCheckout);
    if (!openCheckout) triggerFeedback(option.id);
  };

  const handleBookCar = (car: CarRentalOption, openCheckout: boolean) => {
    const days = carDaysMap[car.id] || 1;
    const withInsurance = carInsuranceMap[car.id] ?? true;
    const insuranceCost = withInsurance ? 12 * days : 0;
    const total = Number((car.dailyRate * days + insuranceCost).toFixed(2));

    const item: BookingItem = {
      id: `car-${car.id}-${Date.now()}`,
      type: 'car',
      title: `Noleggio Auto: ${car.model}`,
      subtitle: `${car.agency} · Ritiro: ${car.pickupPoint}`,
      restaurantName: restaurant.name,
      regionName: region.italianName,
      date: carPickupDate,
      timeOrDuration: `${days} ${days === 1 ? 'giorno' : 'giorni'}${withInsurance ? ' · Kasko inclusa' : ''}`,
      quantityLabel: `${car.seats} posti · ${car.fuel}`,
      unitPrice: car.dailyRate,
      totalPrice: total,
    };

    onAddBookingItem(item, openCheckout);
    if (!openCheckout) triggerFeedback(car.id);
  };

  const handleBookTable = () => {
    const item: BookingItem = {
      id: `table-${restaurant.id}-${Date.now()}`,
      type: 'table',
      title: `Prenotazione Tavolo · ${restaurant.name}`,
      subtitle: `${restaurant.address} (${restaurant.town})`,
      restaurantName: restaurant.name,
      regionName: region.italianName,
      date: tableDate,
      timeOrDuration: `Ore ${tableTime}`,
      quantityLabel: `${tableGuests} ${tableGuests === 1 ? 'coperto' : 'coperti'} · Zero commissioni`,
      unitPrice: 0,
      totalPrice: 0,
    };
    onAddBookingItem(item, false);
    triggerFeedback('table');
  };

  return (
    <div className="space-y-8">
      {/* Breadcrumb back action */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-[#1C1917] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Torna a {region.italianName} e agli altri locali</span>
        </button>

        <div className="flex items-center gap-4 text-xs text-stone-500">
          <a
            href="#preventivo-locale"
            className="font-semibold text-[#9E1B1B] underline underline-offset-4"
          >
            Vai al Preventivo Vini, Acqua e Coperto
          </a>
          <span>
            {region.italianName} <span aria-hidden="true">/</span> {restaurant.town} ({restaurant.province})
          </span>
        </div>
      </div>

      {/* Main Split: Left Restaurant & Table + Right Cultural Trail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Restaurant Details, Local Dishes & Table Booking */}
        <div className="lg:col-span-5 bg-white border border-stone-200 rounded-2xl p-6 sm:p-7 space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-stone-500">
              <span className="font-semibold text-[#1E4D2B]">{restaurant.partnerTier}</span>
              <span aria-hidden="true">·</span>
              <span>{restaurant.type}</span>
              <span aria-hidden="true">·</span>
              <span>{restaurant.priceRange}</span>
            </div>
            <h1 className="font-display text-3xl font-semibold text-[#1C1917] mt-1.5">
              {restaurant.name}
            </h1>
            <p className="text-sm text-stone-600 mt-2 leading-relaxed">
              {restaurant.specialtyNote}
            </p>

            <div className="mt-4 space-y-1.5 text-xs text-stone-600">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" aria-hidden="true" />
                <span>{restaurant.address}</span>
              </div>
              <div className="flex items-center gap-2 tabular-nums">
                <Clock className="w-3.5 h-3.5 text-stone-400 shrink-0" aria-hidden="true" />
                <span>{restaurant.hours}</span>
              </div>
              <div className="flex items-center gap-2 tabular-nums">
                <Phone className="w-3.5 h-3.5 text-stone-400 shrink-0" aria-hidden="true" />
                <span>{restaurant.phone}</span>
              </div>
            </div>
          </div>

          {/* Dishes prepared with strictly local ingredients */}
          <div className="pt-5 border-t border-stone-200">
            <h2 className="font-display text-lg font-semibold text-[#1C1917]">
              Piatti Preparati (Ingredienti Solo Locali)
            </h2>
            <div className="mt-3 space-y-3">
              {dishesPrepared.map((dish) => (
                <div key={dish.id} className="p-3.5 rounded-xl bg-[#FBF9F5] border border-stone-200">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-[#1C1917]">{dish.name}</span>
                    <span className="font-mono text-xs font-semibold text-[#1C1917] tabular-nums shrink-0">
                      €{getDishPrice(dish).toFixed(2).replace('.', ',')}
                    </span>
                  </div>
                  <p className="text-xs text-stone-600 mt-1">
                    {dish.localIngredients
                      .map((i) => `${i.name} (${i.origin})`)
                      .join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Local Beverages */}
          <div className="pt-5 border-t border-stone-200">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1C1917]">
              <Wine className="w-4 h-4 text-[#9E1B1B]" aria-hidden="true" />
              <span>Carta dei Vini e Bevande Locali</span>
            </div>
            <ul className="mt-2.5 space-y-2 text-xs text-stone-600">
              {region.beverages.map((bev) => (
                <li key={bev.id} className="flex items-start justify-between gap-2">
                  <span>
                    <span className="font-semibold text-[#1C1917]">{bev.name}</span> · {bev.type} ({bev.producerArea})
                  </span>
                  <span className="font-mono font-semibold text-[#1C1917] tabular-nums shrink-0">
                    €{getBeveragePrice(bev).toFixed(2).replace('.', ',')} ({getBeverageServingUnit(bev)})
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Table Reservation Box */}
          <div className="pt-5 border-t border-stone-200 space-y-3">
            <h2 className="font-display text-lg font-semibold text-[#1C1917]">
              Prenota un Tavolo (Senza Commissioni)
            </h2>
            <div className="grid grid-cols-3 gap-2">
              <label className="block">
                <span className="text-[11px] font-medium text-stone-500">Data</span>
                <input
                  type="date"
                  value={tableDate}
                  onChange={(e) => setTableDate(e.target.value)}
                  className="mt-1 w-full px-2.5 py-2 text-xs bg-[#FBF9F5] border border-stone-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#9E1B1B]"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-medium text-stone-500">Orario</span>
                <select
                  value={tableTime}
                  onChange={(e) => setTableTime(e.target.value)}
                  className="mt-1 w-full px-2.5 py-2 text-xs bg-[#FBF9F5] border border-stone-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#9E1B1B]"
                >
                  <option value="12:30">12:30</option>
                  <option value="13:30">13:30</option>
                  <option value="19:30">19:30</option>
                  <option value="20:00">20:00</option>
                  <option value="21:00">21:00</option>
                </select>
              </label>
              <label className="block">
                <span className="text-[11px] font-medium text-stone-500">Ospiti</span>
                <select
                  value={tableGuests}
                  onChange={(e) => setTableGuests(Number(e.target.value))}
                  className="mt-1 w-full px-2.5 py-2 text-xs bg-[#FBF9F5] border border-stone-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#9E1B1B]"
                >
                  {[1, 2, 3, 4, 5, 6, 8].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'ospite' : 'ospiti'}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <button
              type="button"
              onClick={handleBookTable}
              className="w-full py-2.5 px-4 text-sm font-semibold text-[#1C1917] bg-[#F2EDE4] hover:bg-[#E7E0D5] border border-stone-300 rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              {addedFeedbackId === 'table' ? (
                <>
                  <Check className="w-4 h-4 text-[#1E4D2B]" aria-hidden="true" />
                  <span>Tavolo aggiunto al riepilogo prenotazioni</span>
                </>
              ) : (
                <span>Aggiungi Prenotazione Tavolo</span>
              )}
            </button>
          </div>
        </div>

        {/* Right: Cultural Trail in the Surrounding Territory */}
        <div className="lg:col-span-7 bg-white border border-stone-200 rounded-2xl overflow-hidden">
          <div className="relative h-56 sm:h-64 bg-stone-100">
            {!trailImgError ? (
              <img
                src={IMG_CULTURAL_TRAIL}
                alt={`Percorso culturale nel territorio di ${restaurant.town}`}
                referrerPolicy="no-referrer"
                onError={() => setTrailImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-stone-100 text-stone-500">
                <Landmark className="w-8 h-8" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            <div className="absolute bottom-5 left-6 right-6 text-white">
              <p className="text-xs font-medium text-white/85">
                Percorso Culturale nel Territorio Circostante · {restaurant.town}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold mt-1">
                {restaurant.culturalTrailTitle}
              </h2>
            </div>
          </div>

          <div className="p-6 sm:p-7 space-y-6">
            <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
              {restaurant.culturalTrailSummary}
            </p>

            <div className="space-y-4">
              {restaurant.culturalStops.map((stop, idx) => (
                <div
                  key={stop.id}
                  className="p-4 sm:p-5 rounded-xl bg-[#FBF9F5] border border-stone-200 flex flex-col sm:flex-row sm:items-start gap-4"
                >
                  <div className="font-display text-2xl font-semibold text-[#9E1B1B] tabular-nums shrink-0 leading-none pt-0.5">
                    0{idx + 1}.
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                      <span className="font-semibold text-stone-700">{stop.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{stop.distanceLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">Visita: {stop.visitDuration}</span>
                    </div>
                    <h3 className="font-display text-lg font-semibold text-[#1C1917] mt-1">
                      {stop.name}
                    </h3>
                    <p className="text-sm text-stone-600 mt-1.5 leading-relaxed">
                      {stop.description}
                    </p>
                    <p className="text-xs text-stone-500 mt-2 tabular-nums">
                      Orari di apertura: {stop.hours}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Itemized Quote Builder (Piatti, Carta Vini Locali, Acqua, Coperto) */}
      <QuoteRequestSection
        restaurant={restaurant}
        region={region}
        availableDishes={dishesPrepared}
        onQuoteCreated={onQuoteCreated}
      />

      {/* Public Transit Schedules + Ticket Booking & Payment */}
      <section className="bg-white border border-stone-200 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-stone-200">
          <div>
            <p className="text-xs font-medium text-[#9E1B1B]">
              Mobilità Pubblica per {restaurant.town} e Percorso Culturale
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917] mt-1">
              Orari Treni e Bus · Prenota e Paga la Corsa
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-stone-600 bg-[#FBF9F5] border border-stone-300 rounded-lg px-3 py-1.5">
              <Calendar className="w-3.5 h-3.5 text-stone-500" aria-hidden="true" />
              <span>Data viaggio:</span>
              <input
                type="date"
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
                className="bg-transparent font-medium text-[#1C1917] tabular-nums focus:outline-none"
              />
            </label>

            <div className="flex items-center gap-1 p-1 bg-[#F2EDE4] rounded-lg">
              {(['Tutti', 'Treno', 'Bus'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setTransitModeFilter(mode)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    transitModeFilter === mode
                      ? 'bg-white text-[#1C1917] shadow-sm'
                      : 'text-stone-600 hover:text-[#1C1917]'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {filteredTransit.map((option) => {
            const chosenTime = selectedDepartures[option.id] || option.departures[0];
            const pax = passengersMap[option.id] || 1;
            const totalPrice = (option.price * pax).toFixed(2).replace('.', ',');

            return (
              <div
                key={option.id}
                className="p-5 rounded-xl bg-[#FBF9F5] border border-stone-200 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center"
              >
                <div className="lg:col-span-4 space-y-1">
                  <div className="flex items-center gap-2 text-xs text-stone-500">
                    {option.mode === 'Treno' ? (
                      <TrainFront className="w-4 h-4 text-[#9E1B1B]" aria-hidden="true" />
                    ) : (
                      <Bus className="w-4 h-4 text-[#1E4D2B]" aria-hidden="true" />
                    )}
                    <span className="font-semibold text-[#1C1917]">{option.mode}</span>
                    <span aria-hidden="true">·</span>
                    <span>{option.operator}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{option.lineCode}</span>
                  </div>
                  <p className="font-display text-lg font-semibold text-[#1C1917]">
                    {option.from} → {option.to}
                  </p>
                  <p className="text-xs text-stone-500 tabular-nums">
                    Durata stimata: {option.duration} · Tariffa unitaria €{option.price.toFixed(2).replace('.', ',')}
                  </p>
                </div>

                <div className="lg:col-span-4">
                  <p className="text-xs font-medium text-stone-500 mb-2">
                    Seleziona orario di partenza:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {option.departures.map((dep) => (
                      <button
                        key={dep}
                        type="button"
                        onClick={() =>
                          setSelectedDepartures((prev) => ({ ...prev, [option.id]: dep }))
                        }
                        className={`px-2.5 py-1.5 text-xs font-mono tabular-nums rounded-md border transition-colors cursor-pointer ${
                          chosenTime === dep
                            ? 'bg-[#1C1917] text-white border-[#1C1917]'
                            : 'bg-white text-stone-700 border-stone-300 hover:border-[#1C1917]'
                        }`}
                      >
                        {dep}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center justify-end gap-3">
                  <div className="flex items-center justify-between gap-2 bg-white border border-stone-300 rounded-lg px-2.5 py-1.5">
                    <Users className="w-3.5 h-3.5 text-stone-500" aria-hidden="true" />
                    <button
                      type="button"
                      onClick={() =>
                        setPassengersMap((prev) => ({
                          ...prev,
                          [option.id]: Math.max(1, (prev[option.id] || 1) - 1),
                        }))
                      }
                      aria-label="Riduci passeggeri"
                      className="w-6 h-6 rounded hover:bg-stone-100 text-sm font-semibold cursor-pointer"
                    >
                      -
                    </button>
                    <span className="text-xs font-mono tabular-nums w-5 text-center font-semibold">
                      {pax}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setPassengersMap((prev) => ({
                          ...prev,
                          [option.id]: Math.min(8, (prev[option.id] || 1) + 1),
                        }))
                      }
                      aria-label="Aumenta passeggeri"
                      className="w-6 h-6 rounded hover:bg-stone-100 text-sm font-semibold cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleBookTransit(option, false)}
                      className="px-3 py-2 text-xs font-semibold text-[#1C1917] bg-white border border-stone-300 hover:bg-stone-100 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {addedFeedbackId === option.id ? 'Aggiunta!' : '+ Carrello'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleBookTransit(option, true)}
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#9E1B1B] hover:bg-[#7F1D1D] rounded-lg transition-colors whitespace-nowrap cursor-pointer tabular-nums"
                    >
                      Prenota e Paga €{totalPrice}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Car Rental Section */}
      <section className="bg-white border border-stone-200 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-stone-200">
          <div>
            <p className="text-xs font-medium text-[#1E4D2B]">
              Muoviti in Autonomia tra Borghi e Vigneti
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917] mt-1">
              Noleggio Auto nel Territorio
            </h2>
          </div>

          <label className="flex items-center gap-2 text-xs text-stone-600 bg-[#FBF9F5] border border-stone-300 rounded-lg px-3 py-1.5 w-fit">
            <Calendar className="w-3.5 h-3.5 text-stone-500" aria-hidden="true" />
            <span>Data ritiro:</span>
            <input
              type="date"
              value={carPickupDate}
              onChange={(e) => setCarPickupDate(e.target.value)}
              className="bg-transparent font-medium text-[#1C1917] tabular-nums focus:outline-none"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {restaurant.carRentals.map((car) => {
            const days = carDaysMap[car.id] || 1;
            const withInsurance = carInsuranceMap[car.id] ?? true;
            const total = (car.dailyRate * days + (withInsurance ? 12 * days : 0))
              .toFixed(2)
              .replace('.', ',');

            return (
              <div
                key={car.id}
                className="p-6 rounded-xl bg-[#FBF9F5] border border-stone-200 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
                    <span className="font-semibold text-stone-700">{car.category}</span>
                    <span>{car.agency}</span>
                  </div>
                  <div className="flex items-center gap-3 mt-2">
                    <div className="w-10 h-10 rounded-lg bg-stone-200/70 text-[#1C1917] flex items-center justify-center shrink-0">
                      <Car className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-semibold text-[#1C1917]">
                        {car.model}
                      </h3>
                      <p className="text-xs text-stone-600">
                        {car.seats} posti · Cambio {car.transmission} · {car.fuel}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-stone-600 mt-3 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" aria-hidden="true" />
                    <span>Punto ritiro: {car.pickupPoint}</span>
                  </p>

                  <div className="mt-4 pt-4 border-t border-stone-200 flex flex-wrap items-center justify-between gap-3">
                    <label className="text-xs text-stone-700 flex items-center gap-2">
                      <span>Durata:</span>
                      <select
                        value={days}
                        onChange={(e) =>
                          setCarDaysMap((prev) => ({
                            ...prev,
                            [car.id]: Number(e.target.value),
                          }))
                        }
                        className="px-2.5 py-1.5 bg-white border border-stone-300 rounded-md text-xs font-medium tabular-nums"
                      >
                        {[1, 2, 3, 4, 5, 7].map((d) => (
                          <option key={d} value={d}>
                            {d} {d === 1 ? 'giorno' : 'giorni'}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="text-xs text-stone-700 flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={withInsurance}
                        onChange={(e) =>
                          setCarInsuranceMap((prev) => ({
                            ...prev,
                            [car.id]: e.target.checked,
                          }))
                        }
                        className="rounded border-stone-300 accent-[#9E1B1B]"
                      />
                      <span>Copertura Kasko (+€12/g)</span>
                    </label>
                  </div>
                </div>

                <div className="pt-4 border-t border-stone-200 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-xs text-stone-500 block">Totale noleggio</span>
                    <span className="font-mono text-lg font-semibold text-[#1C1917] tabular-nums">
                      €{total}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleBookCar(car, false)}
                      className="px-3 py-2 text-xs font-semibold text-[#1C1917] bg-white border border-stone-300 hover:bg-stone-100 rounded-lg transition-colors cursor-pointer"
                    >
                      {addedFeedbackId === car.id ? 'Aggiunta!' : '+ Carrello'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleBookCar(car, true)}
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#9E1B1B] hover:bg-[#7F1D1D] rounded-lg transition-colors cursor-pointer"
                    >
                      Noleggia e Paga
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
