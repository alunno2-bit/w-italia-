import { useEffect, useMemo, useRef, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { AddTypicalProductModal } from './components/AddTypicalProductModal';
import { BookingCheckoutModal } from './components/BookingCheckoutModal';
import { BrandLogo } from './components/BrandLogo';
import { DirectoryView } from './components/DirectoryView';
import { Header, type ActiveSection } from './components/Header';
import { ItalyPeninsulaMap } from './components/ItalyPeninsulaMap';
import { PartnerModal } from './components/PartnerModal';
import { PartnerPortalSection } from './components/PartnerPortalSection';
import { RegionDetailPanel } from './components/RegionDetailPanel';
import { RestaurantExperienceView } from './components/RestaurantExperienceView';
import { TicketsWalletView } from './components/TicketsWalletView';
import { REGIONS_DATA, REGIONS_LIST } from './data/regionsData';
import { INITIAL_RESTAURANTS } from './data/restaurantsData';
import type {
  BookingItem,
  ConfirmedTicket,
  MacroArea,
  PartnerTier,
  RegionId,
  Restaurant,
  SavedQuote,
  StoredCustomProduct,
} from './types';

const HERO_TABLE_IMAGE = '/src/assets/images/hero_italian_table_1796208667223.jpg';
const STORAGE_TICKETS_KEY = 'vmi_confirmed_tickets_v1';
const STORAGE_PARTNERS_KEY = 'vmi_custom_partners_v1';

export default function App() {
  const [activeSection, setActiveSection] = useState<ActiveSection>('map');
  const [selectedRegionId, setSelectedRegionId] = useState<RegionId | null>(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [macroFilter, setMacroFilter] = useState<MacroArea | 'Tutte'>('Tutte');
  const [searchQuery, setSearchQuery] = useState('');

  const [customProducts, setCustomProducts] = useState<StoredCustomProduct[]>([]);
  const [savedQuotes, setSavedQuotes] = useState<SavedQuote[]>([]);

  const [customRestaurants, setCustomRestaurants] = useState<Restaurant[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PARTNERS_KEY);
      return saved ? (JSON.parse(saved) as Restaurant[]) : [];
    } catch {
      return [];
    }
  });

  const [cartItems, setCartItems] = useState<BookingItem[]>([]);
  const [confirmedTickets, setConfirmedTickets] = useState<ConfirmedTicket[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_TICKETS_KEY);
      return saved ? (JSON.parse(saved) as ConfirmedTicket[]) : [];
    } catch {
      return [];
    }
  });

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isPartnerModalOpen, setIsPartnerModalOpen] = useState(false);
  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);
  const [partnerModalTier, setPartnerModalTier] = useState<PartnerTier>('Eccellenza Regionale');
  const [heroImgError, setHeroImgError] = useState(false);

  const regionPanelRef = useRef<HTMLDivElement | null>(null);

  const allRestaurants = useMemo(
    () => [...customRestaurants, ...INITIAL_RESTAURANTS],
    [customRestaurants]
  );

  // Load persisted custom products & saved quotes from Express backend
  useEffect(() => {
    let active = true;
    async function loadBackendData() {
      try {
        const [productsRes, quotesRes] = await Promise.all([
          fetch('/api/products'),
          fetch('/api/quotes'),
        ]);
        if (productsRes.ok && active) {
          const pData = (await productsRes.json()) as { products?: StoredCustomProduct[] };
          if (Array.isArray(pData.products)) setCustomProducts(pData.products);
        }
        if (quotesRes.ok && active) {
          const qData = (await quotesRes.json()) as { quotes?: SavedQuote[] };
          if (Array.isArray(qData.quotes)) setSavedQuotes(qData.quotes);
        }
      } catch {
        // fallback cleanly if offline
      }
    }
    void loadBackendData();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TICKETS_KEY, JSON.stringify(confirmedTickets));
    } catch {
      // ignore storage quota errors
    }
  }, [confirmedTickets]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PARTNERS_KEY, JSON.stringify(customRestaurants));
    } catch {
      // ignore storage quota errors
    }
  }, [customRestaurants]);

  const handleSelectRegion = (regionId: RegionId) => {
    setSelectedRegionId(regionId);
    setSelectedRestaurant(null);
    setActiveSection('map');
    window.setTimeout(() => {
      regionPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleSelectRestaurant = (restaurant: Restaurant) => {
    setSelectedRegionId(restaurant.regionId);
    setSelectedRestaurant(restaurant);
    setActiveSection('map');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (section: ActiveSection) => {
    setActiveSection(section);
    if (section === 'partner') {
      setSelectedRestaurant(null);
      window.setTimeout(() => {
        document
          .getElementById('area-ristoratori')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      setSelectedRestaurant(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleAddBookingItem = (item: BookingItem, openCheckoutNow = false) => {
    setCartItems((prev) => [...prev, item]);
    if (openCheckoutNow) {
      setIsCheckoutOpen(true);
    }
  };

  const handleRemoveCartItem = (id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleCompletePayment = (
    customerName: string,
    customerEmail: string,
    paymentMethod: string
  ): ConfirmedTicket => {
    const totalPaid = cartItems.reduce((sum, item) => sum + item.totalPrice, 0);
    const code = `VMI-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const ticket: ConfirmedTicket = {
      bookingCode: code,
      createdAt: new Date().toISOString(),
      customerName,
      customerEmail,
      paymentMethod,
      totalPaid,
      items: cartItems,
    };
    setConfirmedTickets((prev) => [ticket, ...prev]);
    setCartItems([]);
    return ticket;
  };

  const handleRegisterPartner = (restaurant: Restaurant) => {
    setCustomRestaurants((prev) => [restaurant, ...prev]);
    setSelectedRegionId(restaurant.regionId);
    setSelectedRestaurant(null);
    setActiveSection('map');
  };

  const handleProductCreated = (product: StoredCustomProduct) => {
    setCustomProducts((prev) => [product, ...prev]);
    setSelectedRegionId(product.regionId);
    setSelectedRestaurant(null);
    setActiveSection('map');
  };

  const handleDeleteCustomProduct = async (id: string) => {
    try {
      const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setCustomProducts((prev) => prev.filter((p) => p.id !== id));
      }
    } catch {
      // ignore network error
    }
  };

  const handleQuoteCreated = (quote: SavedQuote) => {
    setSavedQuotes((prev) => [quote, ...prev]);
  };

  const filteredRegionsList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return REGIONS_LIST.filter((reg) => {
      const matchesMacro = macroFilter === 'Tutte' || reg.macroArea === macroFilter;
      if (!q) return matchesMacro;
      const customForReg = customProducts.filter((p) => p.regionId === reg.id);
      const matchesDish = [...customForReg, ...reg.dishes].some((d) =>
        d.name.toLowerCase().includes(q)
      );
      const matchesBev = reg.beverages.some((b) => b.name.toLowerCase().includes(q));
      return (
        matchesMacro &&
        (reg.italianName.toLowerCase().includes(q) ||
          reg.capital.toLowerCase().includes(q) ||
          matchesDish ||
          matchesBev)
      );
    });
  }, [macroFilter, searchQuery, customProducts]);

  const selectedRegionData = selectedRegionId ? REGIONS_DATA[selectedRegionId] : null;
  const selectedRegionCustomProducts = selectedRegionId
    ? customProducts.filter((p) => p.regionId === selectedRegionId)
    : [];
  const selectedRegionRestaurants = selectedRegionId
    ? allRestaurants.filter((r) => r.regionId === selectedRegionId)
    : [];

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#1C1917]">
      <Header
        activeSection={activeSection}
        onNavigate={handleNavigate}
        cartCount={cartItems.length}
        ticketsCount={confirmedTickets.length + savedQuotes.length}
        onOpenCheckout={() => setIsCheckoutOpen(true)}
        onOpenPartnerModal={() => {
          setPartnerModalTier('Eccellenza Regionale');
          setIsPartnerModalOpen(true);
        }}
      />

      <main className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-8 py-8 sm:py-10 space-y-12">
        {selectedRestaurant && selectedRegionData ? (
          <RestaurantExperienceView
            restaurant={selectedRestaurant}
            region={selectedRegionData}
            customProducts={customProducts}
            onBack={() => setSelectedRestaurant(null)}
            onAddBookingItem={handleAddBookingItem}
            onQuoteCreated={handleQuoteCreated}
          />
        ) : activeSection === 'directory' ? (
          <DirectoryView
            restaurants={allRestaurants}
            onSelectRestaurant={handleSelectRestaurant}
          />
        ) : activeSection === 'tickets' ? (
          <TicketsWalletView
            tickets={confirmedTickets}
            quotes={savedQuotes}
            onExploreMap={() => handleNavigate('map')}
          />
        ) : (
          <>
            {/* HERO: Large Multicolored Peninsula Map + Editorial Index */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              {/* Left Column: Brand identity, search, and 20-region colored selector */}
              <div className="lg:col-span-5 space-y-6">
                <div className="flex items-start gap-4">
                  <BrandLogo size={68} className="shadow-sm" />
                  <div>
                    <p className="text-xs font-medium text-[#9E1B1B]">
                      Atlante Gastronomico · 20 Regioni · Solo Ingredienti Locali
                    </p>
                    <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold text-[#1C1917] leading-[1.12] mt-1">
                      il vero mangiare Italiano
                    </h1>
                  </div>
                </div>

                <p className="text-base text-stone-600 leading-relaxed max-w-xl">
                  Tocca una regione sulla penisola per scoprire i piatti tipici preparati esclusivamente con ingredienti del territorio, la carta dei vini locali e i ristoranti aderenti. Scelto il locale, richiedi un preventivo completo o prenota treni, bus e auto per il percorso culturale.
                </p>

                {/* Quick search & Macro-Area Filter */}
                <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4">
                  <div className="relative">
                    <Search
                      className="w-4 h-4 text-stone-400 absolute left-3.5 top-3"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cerca regione, piatto (es. bombette, friselle) o vino..."
                      className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#FBF9F5] border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9E1B1B]"
                    />
                  </div>

                  <div className="flex items-center gap-1 p-1 bg-[#F2EDE4] rounded-lg overflow-x-auto">
                    {(['Tutte', 'Nord', 'Centro', 'Sud e Isole'] as const).map((area) => (
                      <button
                        key={area}
                        type="button"
                        onClick={() => setMacroFilter(area)}
                        className={`flex-1 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          macroFilter === area
                            ? 'bg-white text-[#1C1917] shadow-sm'
                            : 'text-stone-600 hover:text-[#1C1917]'
                        }`}
                      >
                        {area}
                      </button>
                    ))}
                  </div>

                  {/* Quick 20-Region Colored Selector Grid */}
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <p className="text-xs font-medium text-stone-500 tabular-nums">
                        Elenco rapido ({filteredRegionsList.length} regioni):
                      </p>
                      <button
                        type="button"
                        onClick={() => setIsAddProductModalOpen(true)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#9E1B1B] hover:underline underline-offset-4 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Inserisci prodotto tipico</span>
                      </button>
                    </div>
                    {filteredRegionsList.length === 0 ? (
                      <p className="text-xs text-stone-500 py-3">
                        Nessuna regione corrispondente alla ricerca.
                      </p>
                    ) : (
                      <div className="grid grid-cols-2 gap-1.5 max-h-[280px] overflow-y-auto pr-1">
                        {filteredRegionsList.map((reg) => {
                          const isSelected = selectedRegionId === reg.id;
                          return (
                            <button
                              key={reg.id}
                              type="button"
                              onClick={() => handleSelectRegion(reg.id)}
                              className={`flex items-center gap-2 px-2.5 py-2 rounded-lg text-left text-xs transition-colors border cursor-pointer ${
                                isSelected
                                  ? 'bg-[#1C1917] text-white border-[#1C1917]'
                                  : 'bg-[#FBF9F5] text-[#1C1917] border-stone-200 hover:border-stone-400'
                              }`}
                            >
                              <span
                                className="inline-block w-3 h-3 rounded-sm shrink-0 border border-black/15"
                                style={{ backgroundColor: reg.color }}
                                aria-hidden="true"
                              />
                              <span className="truncate font-medium">{reg.italianName}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column: Dominant Interactive Peninsula Map */}
              <div className="lg:col-span-7 bg-white border border-stone-200 rounded-2xl p-4 sm:p-6">
                <ItalyPeninsulaMap
                  selectedRegionId={selectedRegionId}
                  onSelectRegion={handleSelectRegion}
                  macroFilter={macroFilter}
                  restaurants={allRestaurants}
                />
              </div>
            </section>

            {/* REGION DETAIL PANEL (appears when user clicks a region) */}
            <div ref={regionPanelRef} className="scroll-mt-24">
              {selectedRegionData && (
                <RegionDetailPanel
                  region={selectedRegionData}
                  customProducts={selectedRegionCustomProducts}
                  restaurants={selectedRegionRestaurants}
                  onSelectRestaurant={handleSelectRestaurant}
                  onClearRegion={() => setSelectedRegionId(null)}
                  onOpenAddProduct={() => setIsAddProductModalOpen(true)}
                  onDeleteCustomProduct={handleDeleteCustomProduct}
                />
              )}
            </div>

            {/* Editorial Manifesto & Visual Rest Section */}
            <section className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-stone-200 rounded-2xl overflow-hidden items-stretch">
              <div className="lg:col-span-6 relative min-h-[260px] bg-stone-100">
                {!heroImgError ? (
                  <img
                    src={HERO_TABLE_IMAGE}
                    alt="Tavola tradizionale italiana con pasta fresca, pane artigianale e vino locale"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="w-full h-full object-cover lg:absolute lg:inset-0"
                  />
                ) : (
                  <div className="w-full h-full bg-stone-100 flex items-center justify-center p-8">
                    <BrandLogo size={96} />
                  </div>
                )}
              </div>
              <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-center space-y-4">
                <p className="text-xs font-medium text-[#9E1B1B]">
                  Cucina, Cultura e Territorio in un Solo Viaggio
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917]">
                  Dal piatto tipico al preventivo trasparente, fino al borgo da scoprire
                </h2>
                <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
                  Ogni ristorante aderente garantisce ricette realizzate solo con materie prime della propria regione e permette di richiedere preventivi dettagliati completi di carta dei vini locali, acqua e coperto, affiancati da percorsi culturali e mobilità prenotabile.
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleNavigate('directory')}
                    className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#1C1917] hover:bg-stone-800 rounded-lg transition-colors cursor-pointer"
                  >
                    Sfoglia Tutti i Locali Aderenti
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAddProductModalOpen(true)}
                    className="px-4 py-2 text-xs sm:text-sm font-semibold text-[#1C1917] bg-[#F2EDE4] hover:bg-[#E7E0D5] rounded-lg transition-colors cursor-pointer"
                  >
                    Inserisci Prodotto Tipico
                  </button>
                </div>
              </div>
            </section>

            {/* Partner Restaurateurs Revenue Section */}
            <PartnerPortalSection
              totalRestaurants={allRestaurants.length}
              onSelectPlan={(tier) => {
                setPartnerModalTier(tier);
                setIsPartnerModalOpen(true);
              }}
            />
          </>
        )}
      </main>

      <footer className="border-t border-stone-200 bg-white mt-12">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BrandLogo size={32} />
            <div>
              <p className="font-display text-base font-semibold text-[#1C1917]">
                il vero mangiare Italiano
              </p>
              <p className="text-xs text-stone-500">
                20 Regioni · Ingredienti Solo Locali · Percorsi Culturali & Mobilità
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-stone-500">
            <button
              type="button"
              onClick={() => handleNavigate('map')}
              className="hover:text-[#1C1917] cursor-pointer"
            >
              Mappa Regioni
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('directory')}
              className="hover:text-[#1C1917] cursor-pointer"
            >
              Locali Aderenti
            </button>
            <button
              type="button"
              onClick={() => setIsAddProductModalOpen(true)}
              className="hover:text-[#1C1917] cursor-pointer"
            >
              Inserisci Prodotto Tipico
            </button>
            <button
              type="button"
              onClick={() => {
                setPartnerModalTier('Eccellenza Regionale');
                setIsPartnerModalOpen(true);
              }}
              className="hover:text-[#1C1917] cursor-pointer"
            >
              Diventa Ristorante Partner
            </button>
            <span>© 2026 il vero mangiare Italiano</span>
          </div>
        </div>
      </footer>

      <BookingCheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={cartItems}
        onRemoveItem={handleRemoveCartItem}
        onCompletePayment={handleCompletePayment}
      />

      <PartnerModal
        isOpen={isPartnerModalOpen}
        initialTier={partnerModalTier}
        onClose={() => setIsPartnerModalOpen(false)}
        onRegisterPartner={handleRegisterPartner}
      />

      <AddTypicalProductModal
        isOpen={isAddProductModalOpen}
        initialRegionId={selectedRegionId}
        restaurants={allRestaurants}
        onClose={() => setIsAddProductModalOpen(false)}
        onProductCreated={handleProductCreated}
      />
    </div>
  );
}
