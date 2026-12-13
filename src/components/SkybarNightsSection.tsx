import { useState } from 'react';
import { VENUE_IMAGES } from '../data/venueData';
import { LiveNightlifeEvent } from '../hooks/useVenueCatalog';
import { ResilientImage } from './ResilientImage';

type NightFilter = 'all' | 'rhumba' | 'dj' | 'sports';

interface SkybarNightsSectionProps {
  events: LiveNightlifeEvent[];
  onReserveLounge: (contextNote: string) => void;
}

const NIGHT_FILTERS: { id: NightFilter; label: string }[] = [
  { id: 'all', label: 'All Nights' },
  { id: 'rhumba', label: 'Rhumba & Live' },
  { id: 'dj', label: 'DJ & Themed' },
  { id: 'sports', label: 'Matchday Screens' },
];

export function SkybarNightsSection({ events, onReserveLounge }: SkybarNightsSectionProps) {
  const [filter, setFilter] = useState<NightFilter>('all');

  const activeEvents = events.filter((item) => item.active !== false);
  const visiblePrograms =
    filter === 'all'
      ? activeEvents
      : activeEvents.filter((item) => item.tag === filter);

  return (
    <section id="skybar" className="bg-[#0C0A09] py-20 text-[#FBF9F5] lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-wider text-[#DFBE87]">
              02 · 3rd Floor Skybar, VIP Lounges &amp; Nightlife
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#FBF9F5] text-balance sm:text-5xl">
              Rooftop Evenings, Rhumba Nights &amp; Live Matchdays
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#CEC5B8]">
              Head up to the 3rd floor rooftop experience or settle into our VIP lounges. From
              classic Rhumba and live bands to weekend DJ sets and big-screen football watch
              parties, every night runs smoothly until dawn.
            </p>
          </div>

          <div className="lg:col-span-5 lg:flex lg:justify-end">
            <div
              role="tablist"
              aria-label="Filter nightlife programming"
              className="inline-flex flex-wrap items-center gap-1 rounded-md border border-[#2D2620] bg-[#161310] p-1"
            >
              {NIGHT_FILTERS.map((tab) => {
                const isActive = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setFilter(tab.id)}
                    className={`min-h-[38px] rounded px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-[#8B1A1A] text-white'
                        : 'text-[#CEC5B8] hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-14 grid gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Featured VIP Lounge Visual */}
          <div className="overflow-hidden rounded-lg border border-[#2D2620] bg-[#161310] lg:col-span-6 flex flex-col">
            <div className="aspect-[4/3] w-full overflow-hidden">
              <ResilientImage
                src={VENUE_IMAGES.vipLounge}
                alt="Red Square Villas indoor VIP lounge with plush red and olive sofas, wooden tables, and football TV screens"
                fallbackTitle="VIP Lounge & Bar"
                className="h-full w-full object-cover object-[50%_51%] transition-transform duration-500 hover:scale-[1.02]"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-7">
              <div>
                <p className="text-xs font-medium tracking-wide text-[#DFBE87]">
                  3rd Floor Skybar · VIP Booths · Open 24 Hours
                </p>
                <h3 className="mt-2 font-display text-2xl font-semibold text-[#FBF9F5]">
                  Where Good Vibes Live After Dark
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#CEC5B8]">
                  Reserve a booth for birthdays, watch Premier League and Champions League fixtures
                  with friends, or unwind over chilled bottles and rooftop breezes.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#2A231E] pt-4">
                <span className="text-xs text-[#A99E90]">
                  Typical lounge stay: 30 min – 4 hr
                </span>
                <button
                  type="button"
                  onClick={() => onReserveLounge('VIP Lounge / Skybar Table Booking')}
                  className="rounded-md border border-[#A62424] bg-[#8B1A1A] px-5 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#9E2020] whitespace-nowrap shrink-0"
                >
                  Reserve VIP Lounge
                </button>
              </div>
            </div>
          </div>

          {/* Nightlife Programming List */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-6">
            {visiblePrograms.map((event) => (
              <article
                key={event.id}
                className="flex flex-col justify-between rounded-lg border border-[#2D2620] bg-[#161310] p-6 transition-colors duration-150 hover:border-[#C59B5F]/50"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-xs font-medium tracking-wide text-[#DFBE87]">
                    {event.tagLabel} · {event.cadence}
                  </span>
                  <span className="text-xs text-[#A99E90]">{event.space}</span>
                </div>
                <h3 className="mt-2 font-display text-2xl font-semibold text-[#FBF9F5]">
                  {event.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#CEC5B8]">
                  {event.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
