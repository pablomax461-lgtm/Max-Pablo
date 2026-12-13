import { useEffect, useState } from 'react';
import { Phone, Star } from 'lucide-react';
import { AuthProvider } from './context/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { ResilientImage } from './components/ResilientImage';
import { DiningMenuSection } from './components/DiningMenuSection';
import { SkybarNightsSection } from './components/SkybarNightsSection';
import { AccommodationSection } from './components/AccommodationSection';
import { BookingKind, ReservationSection } from './components/ReservationSection';
import { LocationVisitSection } from './components/LocationVisitSection';
import { Footer } from './components/Footer';
import { AdminPortal } from './components/admin/AdminPortal';
import { useVenueCatalog } from './hooks/useVenueCatalog';
import { VENUE_IMAGES } from './data/venueData';

function isAdminRoute(): boolean {
  return (
    window.location.hash.startsWith('#/admin') ||
    window.location.pathname === '/admin'
  );
}

function RedSquareAppShell() {
  const [viewMode, setViewMode] = useState<'public' | 'admin'>(() =>
    isAdminRoute() ? 'admin' : 'public'
  );
  const [bookingKind, setBookingKind] = useState<BookingKind>('table');
  const [bookingSubject, setBookingSubject] = useState('');

  const {
    settings,
    diningItems,
    nightlifeEvents,
    roomTiers,
    isDatabaseInitialized,
    refreshCatalog,
    seedInitialCatalog,
  } = useVenueCatalog();

  useEffect(() => {
    const syncRoute = () => {
      setViewMode(isAdminRoute() ? 'admin' : 'public');
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  const switchToAdmin = () => {
    window.location.hash = '#/admin';
    setViewMode('admin');
    window.scrollTo({ top: 0 });
  };

  const switchToPublic = () => {
    if (window.location.pathname === '/admin') {
      window.history.pushState({}, '', '/');
    }
    window.location.hash = '#/';
    setViewMode('public');
    window.scrollTo({ top: 0 });
  };

  const scrollToReserve = (kind: BookingKind, subject: string) => {
    setBookingKind(kind);
    setBookingSubject(subject);
    const el = document.getElementById('reserve');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  if (viewMode === 'admin') {
    return (
      <AdminPortal
        settings={settings}
        diningItems={diningItems}
        nightlifeEvents={nightlifeEvents}
        roomTiers={roomTiers}
        isDatabaseInitialized={isDatabaseInitialized}
        onInitializeDatabase={seedInitialCatalog}
        onRefreshCatalog={refreshCatalog}
        onSwitchToPublic={switchToPublic}
      />
    );
  }

  return (
    <div id="top" className="min-h-screen bg-[#FAF8F5] text-[#171412]">
      <Header
        onReserveClick={() => scrollToReserve('table', 'Table or Room Reservation')}
        onOpenAdmin={switchToAdmin}
      />

      <main>
        {/* Hero Section */}
        <section className="bg-[#171412] text-[#FAF8F5]">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-stretch">
              <div className="flex flex-col justify-between lg:col-span-5">
                <div>
                  <p className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-wide text-[#D6CEC5]">
                    <span>{settings.addressLine}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 tabular-nums text-[#F59E0B]">
                      <Star className="h-3.5 w-3.5 fill-[#F59E0B]" aria-hidden="true" />
                      {settings.googleRating} ({settings.googleReviewCount} Google reviews)
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Open 24 Hours</span>
                  </p>

                  <h1 className="mt-5 font-display text-[clamp(2.25rem,4vw,3.75rem)] font-semibold leading-[1.08] tracking-tight text-white text-balance">
                    {settings.heroTitle}
                  </h1>

                  <p className="mt-5 max-w-xl text-base leading-relaxed text-[#D6CEC5]">
                    {settings.heroSubtitle}
                  </p>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => scrollToReserve('table', 'Restaurant / Skybar Table')}
                    className="min-h-[46px] rounded-lg bg-[#991B1B] px-6 py-3 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#B91C1C] whitespace-nowrap shrink-0"
                  >
                    Book a Table or Room
                  </button>

                  <a
                    href={`tel:${settings.primaryPhoneDisplay.replace(/\s+/g, '')}`}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-[#3E3731] px-4 py-3 text-sm font-medium tabular-nums text-[#FAF8F5] transition-colors duration-150 hover:border-[#FAF8F5] whitespace-nowrap shrink-0"
                  >
                    <Phone className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
                    <span>{settings.primaryPhoneDisplay}</span>
                  </a>
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-[#2E2823] bg-[#211C19] lg:col-span-7">
                <div className="aspect-[16/9] w-full overflow-hidden lg:h-full">
                  <ResilientImage
                    src={VENUE_IMAGES.heroSkybar}
                    alt="Red Square Villas evening exterior along Kangundo Road in Nairobi with flags and lit terrace"
                    fallbackTitle="Red Square Villas · Kangundo Rd"
                    className="h-full w-full object-cover object-[50%_51%]"
                  />
                </div>
              </div>
            </div>

            {/* Full-width 4-column hospitality overview strip */}
            <dl className="mt-12 grid grid-cols-1 gap-6 border-t border-[#2E2823] pt-8 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <dt className="text-xs font-medium text-[#A89E92]">Hours &amp; Check-In</dt>
                <dd className="mt-1.5 font-display text-lg font-semibold text-white">
                  Open 24/7 · Check-in 14:00
                </dd>
                <p className="mt-0.5 text-xs text-[#A89E92]">
                  Kitchen, bar &amp; reception open day and night
                </p>
              </div>

              <div>
                <dt className="text-xs font-medium text-[#A89E92]">Guest Rating</dt>
                <dd className="mt-1.5 font-display text-lg font-semibold tabular-nums text-white">
                  {settings.googleRating} ★ · {settings.googleReviewCount} Reviews
                </dd>
                <p className="mt-0.5 text-xs text-[#A89E92]">
                  Praised for nightlife, dining, service &amp; parking
                </p>
              </div>

              <div>
                <dt className="text-xs font-medium text-[#A89E92]">Dining &amp; Nightlife</dt>
                <dd className="mt-1.5 font-display text-lg font-semibold text-white">
                  Choma, Skybar &amp; Rhumba
                </dd>
                <p className="mt-0.5 text-xs text-[#A89E92]">
                  Mbuzi &amp; kuku choma, VIP lounges, live DJ &amp; football
                </p>
              </div>

              <div>
                <dt className="text-xs font-medium text-[#A89E92]">Stay &amp; Convenience</dt>
                <dd className="mt-1.5 font-display text-lg font-semibold text-white">
                  Free Wi-Fi &amp; Parking
                </dd>
                <p className="mt-0.5 text-xs text-[#A89E92]">
                  Adjacent to Headquarters Villas, Kangundo Rd
                </p>
              </div>
            </dl>
          </div>
        </section>

        <DiningMenuSection
          items={diningItems}
          onReserveTable={(note) => scrollToReserve('table', note)}
        />

        <SkybarNightsSection
          events={nightlifeEvents}
          onReserveLounge={(note) => scrollToReserve('table', note)}
        />

        <AccommodationSection
          rooms={roomTiers}
          onCheckRates={(roomName) => scrollToReserve('room', roomName)}
        />

        <ReservationSection
          settings={settings}
          selectedKind={bookingKind}
          prefilledSubject={bookingSubject}
          onKindChange={setBookingKind}
        />

        <LocationVisitSection />
      </main>

      <Footer settings={settings} onOpenAdmin={switchToAdmin} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <RedSquareAppShell />
      </AuthProvider>
    </ErrorBoundary>
  );
}
