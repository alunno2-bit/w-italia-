import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { REGIONS_DATA, REGIONS_LIST } from '../data/regionsData';
import type { PartnerTier, RegionId, Restaurant } from '../types';

interface PartnerModalProps {
  isOpen: boolean;
  initialTier: PartnerTier;
  onClose: () => void;
  onRegisterPartner: (restaurant: Restaurant) => void;
}

export function PartnerModal({
  isOpen,
  initialTier,
  onClose,
  onRegisterPartner,
}: PartnerModalProps) {
  const [name, setName] = useState('');
  const [regionId, setRegionId] = useState<RegionId>('tuscany');
  const [town, setTown] = useState('');
  const [province, setProvince] = useState('');
  const [address, setAddress] = useState('');
  const [type, setType] = useState<Restaurant['type']>('Trattoria');
  const [tier, setTier] = useState<PartnerTier>(initialTier);
  const [localSuppliers, setLocalSuppliers] = useState('');
  const [trailName, setTrailName] = useState('');
  const [confirmedName, setConfirmedName] = useState<string | null>(null);

  useEffect(() => {
    setTier(initialTier);
  }, [initialTier]);

  if (!isOpen) return null;

  const region = REGIONS_DATA[regionId];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !town.trim()) return;

    const cleanTown = town.trim();
    const cleanProv = (province.trim() || region.capital.slice(0, 2)).toUpperCase();
    const newRest: Restaurant = {
      id: `partner-${Date.now()}`,
      name: name.trim(),
      regionId,
      town: cleanTown,
      province: cleanProv,
      address: address.trim() || `Via Centrale 10, ${cleanTown}`,
      type,
      partnerTier: tier,
      priceRange: '€€',
      hours: '12:00–15:00 · 19:00–22:30',
      phone: '+39 06 94801122',
      dishIds: region.dishes.map((d) => d.id),
      specialtyNote: localSuppliers.trim()
        ? `Fornitori locali certificati: ${localSuppliers.trim()}.`
        : `Cucina tradizionale di ${region.italianName} con materie prime del territorio di ${cleanTown}.`,
      culturalTrailTitle:
        trailName.trim() || `Borgo Storico e Monumenti di ${cleanTown}`,
      culturalTrailSummary: `Itinerario culturale consigliato attorno al locale alla scoperta di ${cleanTown} e dei borghi limitrofi.`,
      culturalStops: [
        {
          id: `cs-new-${Date.now()}-1`,
          name: `Centro Storico e Piazza Principale di ${cleanTown}`,
          category: 'Patrimonio Urbano',
          distanceLabel: '250 m a piedi (3 min)',
          visitDuration: '45 min',
          hours: 'Sempre accessibile',
          description: `Passeggiata tra architetture storiche, botteghe artigiane e monumenti civici di ${cleanTown}.`,
        },
        {
          id: `cs-new-${Date.now()}-2`,
          name: `Museo del Territorio e Cantine di ${cleanTown}`,
          category: 'Museo e Tradizioni',
          distanceLabel: '600 m a piedi (8 min)',
          visitDuration: '1 ora',
          hours: '09:30–18:00',
          description: `Raccolta storica dedicata alla cultura agricola e artistica della provincia di ${cleanProv}.`,
        },
      ],
      transitOptions: [
        {
          id: `tr-new-${Date.now()}-t`,
          mode: 'Treno',
          operator: 'Trenitalia Regionale',
          lineCode: 'REG 2418',
          from: `${region.capital} Centrale`,
          to: `Stazione ${cleanTown}`,
          departures: ['09:00', '11:30', '15:15', '18:20'],
          duration: '38 min',
          price: 5.4,
        },
        {
          id: `tr-new-${Date.now()}-b`,
          mode: 'Bus',
          operator: `Autolinee ${region.italianName}`,
          lineCode: 'BUS 104',
          from: `Autostazione ${region.capital}`,
          to: `${cleanTown} Centro`,
          departures: ['08:30', '12:00', '16:10', '19:00'],
          duration: '50 min',
          price: 4.2,
        },
      ],
      carRentals: [
        {
          id: `car-new-${Date.now()}`,
          agency: 'ItaliaDrive Territorio',
          pickupPoint: `Stazione di ${cleanTown}`,
          model: 'Fiat Panda Hybrid',
          category: 'City Car Ibrida',
          transmission: 'Manuale',
          fuel: 'Ibrida',
          dailyRate: 42,
          seats: 5,
        },
      ],
    };

    onRegisterPartner(newRest);
    setConfirmedName(newRest.name);
  };

  const handleResetClose = () => {
    setConfirmedName(null);
    setName('');
    setTown('');
    setProvince('');
    setAddress('');
    setLocalSuppliers('');
    setTrailName('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="partner-modal-title"
    >
      <div className="bg-white border border-stone-200 rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="sticky top-0 bg-white border-b border-stone-200 px-6 py-4 flex items-center justify-between gap-4 z-10">
          <h2 id="partner-modal-title" className="font-display text-2xl font-semibold text-[#1C1917]">
            Adesione Ristoratore Partner
          </h2>
          <button
            type="button"
            onClick={handleResetClose}
            aria-label="Chiudi modulo"
            className="p-2 rounded-lg text-stone-500 hover:bg-stone-100 hover:text-[#1C1917] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {confirmedName ? (
            <div className="space-y-5 text-center py-4">
              <CheckCircle2 className="w-10 h-10 text-[#1E4D2B] mx-auto" />
              <h3 className="font-display text-2xl font-semibold text-[#1C1917]">
                Benvenuto nella rete, {confirmedName}!
              </h3>
              <p className="text-sm text-stone-600 max-w-md mx-auto leading-relaxed">
                Il tuo locale è stato attivato con il piano <span className="font-semibold text-[#1C1917]">{tier}</span> ed è ora visibile nella regione{' '}
                <span className="font-semibold text-[#1C1917]">{region.italianName}</span> con percorso culturale e mobilità collegati.
              </p>
              <button
                type="button"
                onClick={handleResetClose}
                className="px-6 py-2.5 text-sm font-semibold text-white bg-[#9E1B1B] hover:bg-[#7F1D1D] rounded-lg cursor-pointer"
              >
                Vedi il Locale nella Regione
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-xs text-stone-600 leading-relaxed">
                Requisito obbligatorio di adesione: almeno l’85% delle materie prime utilizzate per i piatti tipici deve provenire da produttori della stessa regione.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block sm:col-span-2">
                  <span className="text-xs font-medium text-stone-600">Nome del Ristorante *</span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Es. Osteria Antichi Sapori"
                    className="mt-1 w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E1B1B]"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-stone-600">Regione *</span>
                  <select
                    value={regionId}
                    onChange={(e) => setRegionId(e.target.value as RegionId)}
                    className="mt-1 w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E1B1B]"
                  >
                    {REGIONS_LIST.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.italianName}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-stone-600">Tipologia Locale</span>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as Restaurant['type'])}
                    className="mt-1 w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E1B1B]"
                  >
                    <option value="Osteria">Osteria</option>
                    <option value="Trattoria">Trattoria</option>
                    <option value="Agriturismo">Agriturismo</option>
                    <option value="Locanda Storica">Locanda Storica</option>
                  </select>
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-stone-600">Comune / Borgo *</span>
                  <input
                    type="text"
                    required
                    value={town}
                    onChange={(e) => setTown(e.target.value)}
                    placeholder="Es. Montalcino"
                    className="mt-1 w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E1B1B]"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-stone-600">Provincia (Sigla)</span>
                  <input
                    type="text"
                    maxLength={2}
                    value={province}
                    onChange={(e) => setProvince(e.target.value.toUpperCase())}
                    placeholder="Es. SI"
                    className="mt-1 w-full px-3 py-2 text-sm uppercase bg-[#FBF9F5] border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E1B1B]"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className="text-xs font-medium text-stone-600">Indirizzo completo</span>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Es. Via Matteotti 14"
                    className="mt-1 w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E1B1B]"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className="text-xs font-medium text-stone-600">
                    Fornitori Locali & Ingredienti Km 0
                  </span>
                  <input
                    type="text"
                    value={localSuppliers}
                    onChange={(e) => setLocalSuppliers(e.target.value)}
                    placeholder="Es. Caseificio Val d'Orcia, Mulino biologico locale, Frantoio del borgo"
                    className="mt-1 w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E1B1B]"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className="text-xs font-medium text-stone-600">
                    Percorso Culturale nel Territorio Circostante
                  </span>
                  <input
                    type="text"
                    value={trailName}
                    onChange={(e) => setTrailName(e.target.value)}
                    placeholder="Es. Fortezza medievale e Abbazia romanica"
                    className="mt-1 w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E1B1B]"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className="text-xs font-medium text-stone-600">Piano di Adesione</span>
                  <select
                    value={tier}
                    onChange={(e) => setTier(e.target.value as PartnerTier)}
                    className="mt-1 w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E1B1B]"
                  >
                    <option value="Osteria Aderente">Osteria Aderente — €49/mese</option>
                    <option value="Eccellenza Regionale">Eccellenza Regionale — €99/mese</option>
                    <option value="Circuito Turistico">Circuito Turistico — €179/mese</option>
                  </select>
                </label>
              </div>

              <div className="pt-3 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleResetClose}
                  className="px-4 py-2 text-sm font-medium text-stone-600 hover:text-[#1C1917] cursor-pointer"
                >
                  Annulla
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 text-sm font-semibold text-white bg-[#9E1B1B] hover:bg-[#7F1D1D] rounded-lg transition-colors cursor-pointer"
                >
                  Attiva Adesione Partner
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
