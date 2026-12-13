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
    <div id="top" className="min-h-screen bg-[#FBF9F5] text-[#171310]">
      <Header
        onReserveClick={() => scrollToReserve('table', 'Table or Room Reservation')}
        onOpenAdmin={switchToAdmin}
      />

      <main>
        {/* Obsidian & Gold Luxury Hotel Hero Section */}
        <section className="bg-[#0C0A09] text-[#FBF9F5]">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-stretch">
              <div className="flex flex-col justify-between lg:col-span-5">
                <div>
                  <p className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-wide text-[#CEC5B8]">
                    <span>{settings.addressLine}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 tabular-nums text-[#DFBE87]">
                      <Star className="h-3.5 w-3.5 fill-[#DFBE87]" aria-hidden="true" />
                      {settings.googleRating} ({settings.googleReviewCount} Google reviews)
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Open 24 Hours</span>
                  </p>

                  <h1 className="mt-6 font-display text-[clamp(2.5rem,4.4vw,4.15rem)] font-semibold leading-[1.04] tracking-tight text-[#FBF9F5] text-balance">
                    {settings.heroTitle}
                  </h1>

                  <p className="mt-6 max-w-xl text-base leading-relaxed text-[#CEC5B8]">
                    {settings.heroSubtitle}
                  </p>
                </div>

                <div className="mt-10 flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => scrollToReserve('table', 'Restaurant / Skybar Table')}
                    className="min-h-[48px] rounded-md border border-[#A62424] bg-[#8B1A1A] px-7 py-3 text-sm font-medium tracking-wide text-white transition-colors duration-150 hover:bg-[#9E2020] whitespace-nowrap shrink-0"
                  >
                    Book a Table or Stay
                  </button>

                  <a
                    href={`tel:${settings.primaryPhoneDisplay.replace(/\s+/g, '')}`}
                    className="inline-flex min-h-[48px] items-center gap-2.5 rounded-md border border-[#382F28] bg-[#161310] px-5 py-3 text-sm font-medium tabular-nums text-[#FBF9F5] transition-colors duration-150 hover:border-[#C59B5F] whitespace-nowrap shrink-0"
                  >
                    <Phone className="h-4 w-4 text-[#DFBE87]" aria-hidden="true" />
                    <span>{settings.primaryPhoneDisplay}</span>
                  </a>
                </div>
              </div>

              <div className="overflow-hidden rounded-lg border border-[#2D2620] bg-[#161310] lg:col-span-7">
                <div className="aspect-[16/9] w-full overflow-hidden lg:h-full">
                  <ResilientImage
                    src={VENUE_IMAGES.heroSkybar}
                    alt="Red Square Villas evening exterior along Kangundo Road in Nairobi with flags and lit terrace"
                    fallbackTitle="Red Square Villas · Kangundo Rd"
                    className="h-full w-full object-cover object-[50%_51%] transition-transform duration-500 hover:scale-[1.015]"
                  />
                </div>
              </div>
            </div>

            {/* Full-width 4-column luxury hospitality overview strip */}
            <dl className="mt-14 grid grid-cols-1 gap-8 border-t border-[#2A231E] pt-9 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <dt className="text-xs font-medium tracking-wide text-[#DFBE87]">
                  24/7 Concierge &amp; Check-In
                </dt>
                <dd className="mt-2 font-display text-2xl font-semibold text-[#FBF9F5]">
                  Open 24 Hours · 14:00 Check-In
                </dd>
                <p className="mt-1 text-xs text-[#A99E90]">
                  Kitchen, bar &amp; reception open day and night
                </p>
              </div>

              <div>
                <dt className="text-xs font-medium tracking-wide text-[#DFBE87]">
                  Verified Hospitality
                </dt>
                <dd className="mt-2 font-display text-2xl font-semibold tabular-nums text-[#FBF9F5]">
                  {settings.googleRating} ★ · {settings.googleReviewCount} Reviews
                </dd>
                <p className="mt-1 text-xs text-[#A99E90]">
                  Praised for nightlife, dining, service &amp; parking
                </p>
              </div>

              <div>
                <dt className="text-xs font-medium tracking-wide text-[#DFBE87]">
                  Dining &amp; Skybar
                </dt>
                <dd className="mt-2 font-display text-2xl font-semibold text-[#FBF9F5]">
                  Choma, Rooftop &amp; Rhumba
                </dd>
                <p className="mt-1 text-xs text-[#A99E90]">
                  Mbuzi &amp; kuku choma, VIP lounges, live DJ &amp; football
                </p>
              </div>

              <div>
                <dt className="text-xs font-medium tracking-wide text-[#DFBE87]">
                  Stay &amp; Arrival
                </dt>
                <dd className="mt-2 font-display text-2xl font-semibold text-[#FBF9F5]">
                  Free Wi-Fi &amp; Private Parking
                </dd>
                <p className="mt-1 text-xs text-[#A99E90]">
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
