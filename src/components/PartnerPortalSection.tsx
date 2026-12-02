import { Check } from 'lucide-react';
import type { PartnerTier } from '../types';

interface PartnerPortalSectionProps {
  totalRestaurants: number;
  onSelectPlan: (tier: PartnerTier) => void;
}

const PLANS: Array<{
  tier: PartnerTier;
  price: number;
  subtitle: string;
  highlighted?: boolean;
  features: string[];
}> = [
  {
    tier: 'Osteria Aderente',
    price: 49,
    subtitle: 'Per osterie e trattorie familiari a filiera corta',
    features: [
      'Presenza nella mappa regionale ufficiale',
      'Scheda piatti con certificazione ingredienti solo locali',
      'Prenotazione tavoli diretta senza commissioni sul coperto',
      'Abilitazione elenco bevande del territorio',
    ],
  },
  {
    tier: 'Eccellenza Regionale',
    price: 99,
    subtitle: 'Per locali storici e agriturismi con percorso culturale',
    highlighted: true,
    features: [
      'Tutto quanto incluso nel piano Osteria Aderente',
      'Abbinamento diretto a un percorso culturale nel territorio',
      'Collegamento orari treni, bus e biglietteria integrata',
      'Priorità di visibilità nella scheda regionale',
    ],
  },
  {
    tier: 'Circuito Turistico',
    price: 179,
    subtitle: 'Per realtà ricettive e consorzi enogastronomici',
    features: [
      'Tutto quanto incluso nel piano Eccellenza Regionale',
      'Integrazione dedicata con punti di noleggio auto locali',
      'Schede multilingua per viaggiatori e gruppi organizzati',
      'Report mensile sui flussi turistici e prenotazioni',
    ],
  },
];

export function PartnerPortalSection({
  totalRestaurants,
  onSelectPlan,
}: PartnerPortalSectionProps) {
  return (
    <section
      id="area-ristoratori"
      className="bg-white border border-stone-200 rounded-2xl p-6 sm:p-10 space-y-8"
    >
      <div className="max-w-3xl">
        <p className="text-xs font-medium text-[#9E1B1B]">
          Modello di Sostenibilità · Adesione Ristoratori
        </p>
        <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917] mt-1.5">
          Porta il tuo Ristorante ne «il vero mangiare Italiano»
        </h2>
        <p className="text-base text-stone-600 mt-3 leading-relaxed">
          Il progetto si sostiene esclusivamente grazie ai ristoratori che aderiscono alla rete della vera cucina regionale. Nessuna commissione sui coperti: paghi un canone trasparente e colleghi la tua cucina alle linee ferroviarie, agli autobus e ai percorsi culturali del tuo territorio. Oggi la rete conta{' '}
          <span className="font-semibold text-[#1C1917] tabular-nums">
            {totalRestaurants} locali aderenti
          </span>{' '}
          in 20 regioni.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {PLANS.map((plan) => (
          <div
            key={plan.tier}
            className={`rounded-xl p-6 flex flex-col justify-between gap-6 border ${
              plan.highlighted
                ? 'bg-[#FBF9F5] border-[#9E1B1B]'
                : 'bg-[#FBF9F5] border-stone-200'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-xl font-semibold text-[#1C1917]">
                  {plan.tier}
                </h3>
                {plan.highlighted && (
                  <span className="text-xs font-semibold text-[#9E1B1B]">Consigliato</span>
                )}
              </div>
              <p className="text-xs text-stone-600 mt-1">{plan.subtitle}</p>

              <div className="mt-5 pb-5 border-b border-stone-200 flex items-baseline gap-1">
                <span className="font-mono text-3xl font-semibold text-[#1C1917] tabular-nums">
                  €{plan.price}
                </span>
                <span className="text-xs text-stone-500">/ mese · disdici quando vuoi</span>
              </div>

              <ul className="mt-5 space-y-2.5">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5 text-xs text-stone-700 leading-relaxed">
                    <Check className="w-4 h-4 text-[#1E4D2B] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onSelectPlan(plan.tier)}
              className={`w-full py-2.5 px-4 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                plan.highlighted
                  ? 'bg-[#9E1B1B] text-white hover:bg-[#7F1D1D]'
                  : 'bg-white text-[#1C1917] border border-stone-300 hover:bg-stone-100'
              }`}
            >
              Aderisci con {plan.tier}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
