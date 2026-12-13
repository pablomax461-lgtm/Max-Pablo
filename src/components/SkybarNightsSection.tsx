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
    <section id="skybar" className="bg-[#171412] py-20 text-[#FAF8F5] lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="text-sm font-medium tracking-wide text-[#F59E0B]">
              02. 3rd Floor Skybar, VIP Lounges &amp; Nightlife
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white text-balance sm:text-4xl">
              Rooftop Evenings, Rhumba Nights &amp; Live Matchdays
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#D6CEC5]">
              Head up to the 3rd floor rooftop experience or settle into our VIP lounges. From
              classic Rhumba and live bands to weekend DJ sets and big-screen football watch
              parties, every night runs smoothly until dawn.
            </p>
          </div>

          <div className="lg:col-span-5 lg:flex lg:justify-end">
            <div
              role="tablist"
              aria-label="Filter nightlife programming"
              className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#332C27] bg-[#221E1B] p-1"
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
                    className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-[#991B1B] text-white'
                        : 'text-[#C7BDB1] hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Featured VIP Lounge Visual */}
          <div className="overflow-hidden rounded-xl border border-[#2E2823] bg-[#211C19] lg:col-span-6 flex flex-col">
            <div className="aspect-[4/3] w-full overflow-hidden">
              <ResilientImage
                src={VENUE_IMAGES.vipLounge}
                alt="Red Square Villas indoor VIP lounge with plush red and olive sofas, wooden tables, and football TV screens"
                fallbackTitle="VIP Lounge & Bar"
                className="h-full w-full object-cover object-[50%_51%]"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <p className="text-xs font-medium tracking-wide text-[#F59E0B]">
                  3rd Floor Skybar · VIP Booths · Open 24 Hours
                </p>
                <h3 className="mt-2 font-display text-2xl font-semibold text-white">
                  Where Good Vibes Live After Dark
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#D6CEC5]">
                  Reserve a booth for birthdays, watch Premier League and Champions League fixtures
                  with friends, or unwind over chilled bottles and rooftop breezes.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#332C27] pt-4">
                <span className="text-xs text-[#C7BDB1]">
                  Typical lounge stay: 30 min – 4 hr
                </span>
                <button
                  type="button"
                  onClick={() => onReserveLounge('VIP Lounge / Skybar Table Booking')}
                  className="rounded-lg bg-[#991B1B] px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#B91C1C] whitespace-nowrap shrink-0"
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
                className="flex flex-col justify-between rounded-xl border border-[#2E2823] bg-[#211C19] p-6 transition-colors duration-150 hover:border-[#4A4038]"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-xs font-medium tracking-wide text-[#F59E0B]">
                    {event.tagLabel} · {event.cadence}
                  </span>
                  <span className="text-xs text-[#A89E92]">{event.space}</span>
                </div>
                <h3 className="mt-2 font-display text-xl font-semibold text-white">
                  {event.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#D6CEC5]">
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
