import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Plus, Trash2, X } from 'lucide-react';
import { REGIONS_DATA, REGIONS_LIST } from '../data/regionsData';
import type {
  CustomProductPayload,
  DishCategory,
  LocalIngredient,
  RegionId,
  Restaurant,
  StoredCustomProduct,
} from '../types';

interface AddTypicalProductModalProps {
  isOpen: boolean;
  initialRegionId?: RegionId | null;
  restaurants: Restaurant[];
  onClose: () => void;
  onProductCreated: (product: StoredCustomProduct) => void;
}

const CATEGORIES: DishCategory[] = [
  'Antipasto / Lievitato',
  'Latticini',
  'Primo',
  'Secondo',
  'Piatto Unico',
  'Dolce',
];

export function AddTypicalProductModal({
  isOpen,
  initialRegionId,
  restaurants,
  onClose,
  onProductCreated,
}: AddTypicalProductModalProps) {
  const [regionId, setRegionId] = useState<RegionId>(initialRegionId || 'apulia');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<DishCategory>('Antipasto / Lievitato');
  const [price, setPrice] = useState('12');
  const [season, setSeason] = useState('Tutto l’anno');
  const [description, setDescription] = useState('');
  const [ingredients, setIngredients] = useState<LocalIngredient[]>([
    { name: '', origin: '', certification: 'Km 0' },
  ]);
  const [selectedRestaurantIds, setSelectedRestaurantIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [createdProduct, setCreatedProduct] = useState<StoredCustomProduct | null>(null);

  useEffect(() => {
    if (initialRegionId) {
      setRegionId(initialRegionId);
    }
  }, [initialRegionId]);

  const regionRestaurants = restaurants.filter((r) => r.regionId === regionId);

  useEffect(() => {
    // Default select all restaurants in chosen region
    setSelectedRestaurantIds(
      restaurants.filter((r) => r.regionId === regionId).map((r) => r.id)
    );
  }, [regionId, restaurants]);

  if (!isOpen) return null;

  const handleAddIngredient = () => {
    setIngredients((prev) => [
      ...prev,
      { name: '', origin: '', certification: 'Km 0' },
    ]);
  };

  const handleRemoveIngredient = (index: number) => {
    setIngredients((prev) => prev.filter((_, i) => i !== index));
  };

  const handleIngredientChange = (
    index: number,
    field: keyof LocalIngredient,
    value: string
  ) => {
    setIngredients((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const toggleRestaurant = (id: string) => {
    setSelectedRestaurantIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const validIngredients = ingredients
      .map((ing) => ({
        name: ing.name.trim(),
        origin: ing.origin.trim(),
        certification: ing.certification?.trim() || undefined,
      }))
      .filter((ing) => ing.name.length > 0 && ing.origin.length > 0);

    if (validIngredients.length === 0) {
      setErrorMsg('Inserisci almeno un ingrediente con nome e provenienza locale.');
      return;
    }

    const payload: CustomProductPayload = {
      regionId,
      name: name.trim(),
      category,
      description: description.trim(),
      season: season.trim() || 'Tutto l’anno',
      price: Number(price),
      localIngredients: validIngredients,
      restaurantIds: selectedRestaurantIds,
    };

    setSubmitting(true);
    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as {
        product?: StoredCustomProduct;
        error?: string;
      };
      if (!response.ok || !data.product) {
        setErrorMsg(data.error || 'Errore durante il salvataggio sul server.');
        return;
      }
      onProductCreated(data.product);
      setCreatedProduct(data.product);
    } catch {
      setErrorMsg('Errore di connessione al backend. Riprova.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setCreatedProduct(null);
    setName('');
    setDescription('');
    setPrice('12');
    setIngredients([{ name: '', origin: '', certification: 'Km 0' }]);
    setErrorMsg('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-product-title"
    >
      <div className="bg-white border border-stone-200 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="sticky top-0 bg-white border-b border-stone-200 px-6 py-4 flex items-center justify-between gap-4 z-10">
          <h2 id="add-product-title" className="font-display text-2xl font-semibold text-[#1C1917]">
            Inserisci Nuovo Prodotto Tipico (Backend)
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
          {createdProduct ? (
            <div className="py-6 text-center space-y-4">
              <CheckCircle2 className="w-10 h-10 text-[#1E4D2B] mx-auto" />
              <h3 className="font-display text-2xl font-semibold text-[#1C1917]">
                Prodotto Tipico Salvato sul Server
              </h3>
              <p className="text-sm text-stone-600 max-w-md mx-auto">
                <span className="font-semibold text-[#1C1917]">{createdProduct.name}</span> è stato aggiunto alla regione{' '}
                <span className="font-semibold text-[#1C1917]">
                  {REGIONS_DATA[createdProduct.regionId].italianName}
                </span>{' '}
                ed è subito disponibile nel menu e nei preventivi.
              </p>
              <button
                type="button"
                onClick={handleResetAndClose}
                className="px-6 py-2.5 text-sm font-semibold text-white bg-[#9E1B1B] hover:bg-[#7F1D1D] rounded-lg cursor-pointer"
              >
                Visualizza nella Regione
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                  <span className="text-xs font-medium text-stone-600">Categoria *</span>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as DishCategory)}
                    className="mt-1 w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E1B1B]"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block sm:col-span-2">
                  <span className="text-xs font-medium text-stone-600">
                    Nome Piatto o Prodotto Tipico *
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Es. Caciocavallo Podolico del Gargano alla Brace"
                    className="mt-1 w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E1B1B]"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-stone-600">
                    Prezzo Indicativo (€) *
                  </span>
                  <input
                    type="number"
                    min="1"
                    max="500"
                    step="0.5"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#FBF9F5] border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E1B1B]"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-stone-600">Stagionalità</span>
                  <input
                    type="text"
                    value={season}
                    onChange={(e) => setSeason(e.target.value)}
                    placeholder="Es. Tutto l’anno"
                    className="mt-1 w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E1B1B]"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className="text-xs font-medium text-stone-600">
                    Descrizione e Preparazione Tradizionale *
                  </span>
                  <textarea
                    required
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Descrivi il piatto o prodotto e il metodo di preparazione locale..."
                    className="mt-1 w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E1B1B]"
                  />
                </label>
              </div>

              {/* Strictly local ingredients list */}
              <div className="pt-3 border-t border-stone-200 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[#1E4D2B]">
                      Ingredienti Esclusivamente Locali *
                    </p>
                    <p className="text-[11px] text-stone-500">
                      Indica sempre la provenienza territoriale (comune, valle o provincia).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddIngredient}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#1C1917] bg-[#F2EDE4] hover:bg-[#E7E0D5] rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Aggiungi Ingrediente</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  {ingredients.map((ing, idx) => (
                    <div
                      key={`ing-row-${idx}`}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-3 rounded-xl bg-[#FBF9F5] border border-stone-200"
                    >
                      <input
                        type="text"
                        required
                        placeholder="Ingrediente (es. Farina di grano arso)"
                        value={ing.name}
                        onChange={(e) => handleIngredientChange(idx, 'name', e.target.value)}
                        className="sm:col-span-5 px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded-md"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Provenienza (es. Altamura BA)"
                        value={ing.origin}
                        onChange={(e) => handleIngredientChange(idx, 'origin', e.target.value)}
                        className="sm:col-span-4 px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded-md"
                      />
                      <select
                        value={ing.certification || 'Km 0'}
                        onChange={(e) =>
                          handleIngredientChange(idx, 'certification', e.target.value)
                        }
                        className="sm:col-span-2 px-2 py-1.5 text-xs bg-white border border-stone-300 rounded-md"
                      >
                        <option value="Km 0">Km 0</option>
                        <option value="DOP">DOP</option>
                        <option value="IGP">IGP</option>
                        <option value="PAT">PAT</option>
                        <option value="DOC">DOC</option>
                      </select>
                      <div className="sm:col-span-1 flex justify-end">
                        {ingredients.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveIngredient(idx)}
                            aria-label="Rimuovi ingrediente"
                            className="p-1.5 text-stone-400 hover:text-[#9E1B1B] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Associate with partner restaurants */}
              {regionRestaurants.length > 0 && (
                <div className="pt-3 border-t border-stone-200 space-y-2">
                  <p className="text-xs font-medium text-stone-600">
                    Locali della regione che preparano questo prodotto:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {regionRestaurants.map((rest) => {
                      const active = selectedRestaurantIds.includes(rest.id);
                      return (
                        <button
                          key={rest.id}
                          type="button"
                          onClick={() => toggleRestaurant(rest.id)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#1C1917] text-white border-[#1C1917]'
                              : 'bg-white text-stone-700 border-stone-300 hover:border-stone-500'
                          }`}
                        >
                          {rest.name} ({rest.town})
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {errorMsg && (
                <p className="text-xs font-medium text-[#9E1B1B]" role="alert">
                  {errorMsg}
                </p>
              )}

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-stone-200">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="px-4 py-2 text-sm font-medium text-stone-600 hover:text-[#1C1917] cursor-pointer"
                >
                  Annulla
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 text-sm font-semibold text-white bg-[#9E1B1B] hover:bg-[#7F1D1D] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                >
                  {submitting ? 'Salvataggio...' : 'Salva Prodotto Tipico'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
