import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  onReserveClick: () => void;
  onOpenAdmin: () => void;
}

const NAV_LINKS = [
  { href: '#dining', label: 'Dining & Grill' },
  { href: '#skybar', label: 'Skybar & Nights' },
  { href: '#rooms', label: 'Suites & Stay' },
  { href: '#visit', label: 'Concierge & Visit' },
];

export function Header({ onReserveClick, onOpenAdmin }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleMobileAction = () => {
    setMobileMenuOpen(false);
    onReserveClick();
  };

  const handleMobileAdmin = () => {
    setMobileMenuOpen(false);
    onOpenAdmin();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#2A231E] bg-[#0C0A09]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="font-display text-2xl font-semibold tracking-tight text-[#FBF9F5] whitespace-nowrap shrink-0"
        >
          Red Square Villas
        </a>

        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#CEC5B8] transition-colors duration-150 hover:text-[#DFBE87] hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={onOpenAdmin}
            className="text-sm font-medium text-[#DFBE87] transition-colors duration-150 hover:text-white hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
          >
            Owner Portal
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onReserveClick}
            className="hidden rounded-md border border-[#A62424] bg-[#8B1A1A] px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#9E2020] whitespace-nowrap shrink-0 sm:inline-flex"
          >
            Book Table or Stay
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#322A24] text-[#FBF9F5] transition-colors hover:bg-[#1E1915] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-[#2A231E] bg-[#0C0A09] px-4 py-4 md:hidden">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-md px-3 text-base font-medium text-[#EDE6DA] hover:bg-[#1C1713]"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={handleMobileAdmin}
              className="flex min-h-[44px] items-center rounded-md px-3 text-left text-base font-medium text-[#DFBE87] hover:bg-[#1C1713]"
            >
              Owner Portal
            </button>
            <button
              type="button"
              onClick={handleMobileAction}
              className="mt-2 flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#8B1A1A] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#9E2020]"
            >
              Book Table or Stay
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
