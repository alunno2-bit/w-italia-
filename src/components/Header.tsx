import { BrandLogo } from './BrandLogo';

export type ActiveSection = 'map' | 'directory' | 'tickets' | 'partner';

interface HeaderProps {
  activeSection: ActiveSection;
  onNavigate: (section: ActiveSection) => void;
  cartCount: number;
  ticketsCount: number;
  onOpenCheckout: () => void;
  onOpenPartnerModal: () => void;
}

export function Header({
  activeSection,
  onNavigate,
  cartCount,
  ticketsCount,
  onOpenCheckout,
  onOpenPartnerModal,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-[#FBF9F5]/95 backdrop-blur-sm border-b border-stone-200">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-3 flex items-center justify-between gap-8">
        {/* Zone 1: Brand mark + single-line wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('map')}
          className="flex items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E1B1B] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BrandLogo size={42} />
          <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0">
            il vero mangiare Italiano
          </span>
        </button>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-stone-600">
          <button
            type="button"
            onClick={() => onNavigate('map')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === 'map'
                ? 'border-[#9E1B1B] text-[#1C1917] font-semibold'
                : 'border-transparent hover:text-[#1C1917]'
            }`}
          >
            Mappa Regioni
          </button>
          <button
            type="button"
            onClick={() => onNavigate('directory')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === 'directory'
                ? 'border-[#9E1B1B] text-[#1C1917] font-semibold'
                : 'border-transparent hover:text-[#1C1917]'
            }`}
          >
            Locali e Percorsi
          </button>
          <button
            type="button"
            onClick={() => {
              if (cartCount > 0) {
                onOpenCheckout();
              } else {
                onNavigate('tickets');
              }
            }}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
              activeSection === 'tickets'
                ? 'border-[#9E1B1B] text-[#1C1917] font-semibold'
                : 'border-transparent hover:text-[#1C1917]'
            }`}
          >
            Biglietti e Corse ({cartCount > 0 ? cartCount : ticketsCount})
          </button>
          <button
            type="button"
            onClick={() => onNavigate('partner')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === 'partner'
                ? 'border-[#9E1B1B] text-[#1C1917] font-semibold'
                : 'border-transparent hover:text-[#1C1917]'
            }`}
          >
            Per i Ristoratori
          </button>
        </nav>

        {/* Zone 3: 1 primary CTA action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={cartCount > 0 ? onOpenCheckout : onOpenPartnerModal}
            className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#9E1B1B] hover:bg-[#7F1D1D] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E1B1B] focus-visible:ring-offset-2"
          >
            {cartCount > 0 ? `Paga Corse (${cartCount})` : 'Aderisci al Progetto'}
          </button>
        </div>
      </div>

      {/* Mobile quick navigation strip (only visible below lg) */}
      <div className="lg:hidden border-t border-stone-200/80 px-4 py-2 flex items-center gap-4 overflow-x-auto text-xs font-medium text-stone-600">
        <button
          type="button"
          onClick={() => onNavigate('map')}
          className={`whitespace-nowrap shrink-0 py-1 ${activeSection === 'map' ? 'text-[#9E1B1B] font-semibold' : ''}`}
        >
          Mappa
        </button>
        <button
          type="button"
          onClick={() => onNavigate('directory')}
          className={`whitespace-nowrap shrink-0 py-1 ${activeSection === 'directory' ? 'text-[#9E1B1B] font-semibold' : ''}`}
        >
          Locali e Percorsi
        </button>
        <button
          type="button"
          onClick={() => (cartCount > 0 ? onOpenCheckout() : onNavigate('tickets'))}
          className={`whitespace-nowrap shrink-0 py-1 tabular-nums ${activeSection === 'tickets' ? 'text-[#9E1B1B] font-semibold' : ''}`}
        >
          Corse ({cartCount > 0 ? cartCount : ticketsCount})
        </button>
        <button
          type="button"
          onClick={() => onNavigate('partner')}
          className={`whitespace-nowrap shrink-0 py-1 ${activeSection === 'partner' ? 'text-[#9E1B1B] font-semibold' : ''}`}
        >
          Ristoratori
        </button>
      </div>
    </header>
  );
}
