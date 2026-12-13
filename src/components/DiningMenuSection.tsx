import { useState } from 'react';
import { VENUE_IMAGES } from '../data/venueData';
import { LiveDiningItem } from '../hooks/useVenueCatalog';
import { ResilientImage } from './ResilientImage';

type FilterCategory = 'all' | 'choma' | 'kitchen' | 'drinks';

interface DiningMenuSectionProps {
  items: LiveDiningItem[];
  onReserveTable: (contextNote: string) => void;
}

const FILTER_TABS: { id: FilterCategory; label: string }[] = [
  { id: 'all', label: 'All Offerings' },
  { id: 'choma', label: 'Nyama Choma' },
  { id: 'kitchen', label: 'Kitchen & Platters' },
  { id: 'drinks', label: 'Drinks & Happy Hour' },
];

export function DiningMenuSection({ items, onReserveTable }: DiningMenuSectionProps) {
  const [activeCategory, setActiveCategory] = useState<FilterCategory>('all');

  const availableItems = items.filter((item) => item.available !== false);
  const filteredItems =
    activeCategory === 'all'
      ? availableItems
      : availableItems.filter((item) => item.category === activeCategory);

  return (
    <section id="dining" className="border-t border-[#E5DDD0] bg-[#FBF9F5] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-wider text-[#9A743B]">
              01 · Bar, Grill &amp; Natural Fresh Dining
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#171310] text-balance sm:text-5xl">
              Charcoal Nyama Choma &amp; Fresh Family Tables
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#5C5349]">
              Known along Kangundo Road as a center of natural and fresh food in a warm,
              family-based setup. Enjoy slow-grilled Mbuzi and Kuku Choma, all-you-can-eat
              spreads, happy-hour platters, and private dining rooms served around the clock.
            </p>
          </div>

          <div className="lg:col-span-5 lg:flex lg:justify-end">
            <div
              role="tablist"
              aria-label="Filter dining offerings"
              className="inline-flex flex-wrap items-center gap-1 rounded-md border border-[#DFD6C7] bg-[#F3EFE8] p-1"
            >
              {FILTER_TABS.map((tab) => {
                const isActive = activeCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(tab.id)}
                    className={`min-h-[38px] rounded px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-[#171310] text-[#FBF9F5]'
                        : 'text-[#5C5349] hover:text-[#171310]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Asymmetric Editorial Photo Showcase */}
        <div className="mt-14 grid gap-6 lg:grid-cols-12 lg:items-stretch">
          <div className="overflow-hidden rounded-lg border border-[#DFD6C7] bg-white lg:col-span-5 flex flex-col">
            <div className="aspect-[4/3] w-full overflow-hidden">
              <ResilientImage
                src={VENUE_IMAGES.nyamaChoma}
                alt="Red Square Villas open-air courtyard and charcoal nyama choma grill roasting fresh meat"
                fallbackTitle="Courtyard Charcoal Choma Grill"
                className="h-full w-full object-cover object-[50%_51%] transition-transform duration-500 hover:scale-[1.02]"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-7">
              <div>
                <p className="text-xs font-medium text-[#9A743B]">
                  From the Charcoal Grill · Fresh to Order
                </p>
                <h3 className="mt-2 font-display text-2xl font-semibold text-[#171310]">
                  Signature Mbuzi &amp; Kuku Choma
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#5C5349]">
                  Paired with crisp tomato-onion kachumbari, ugali, roast potatoes, sautéed greens,
                  and ice-cold drinks right from our courtyard grill.
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between gap-4 border-t border-[#EFE9DF] pt-4">
                <span className="text-xs font-medium text-[#5C5349]">
                  Indoor · Garden Patio · Skybar
                </span>
                <button
                  type="button"
                  onClick={() => onReserveTable('Nyama Choma Table Reservation')}
                  className="text-sm font-semibold text-[#8B1A1A] hover:text-[#6B1212] hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
                >
                  Reserve a Choma Table
                </button>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-[#DFD6C7] bg-white lg:col-span-7 flex flex-col">
            <div className="aspect-[4/3] w-full overflow-hidden lg:aspect-[16/10] lg:flex-1">
              <ResilientImage
                src={VENUE_IMAGES.gardenDining}
                alt="Sunny outdoor garden dining terrace with wooden chairs, tables, and lush greenery at Red Square Villas"
                fallbackTitle="Garden Patio & Family Dining"
                className="h-full w-full object-cover object-[50%_54%] transition-transform duration-500 hover:scale-[1.02]"
              />
            </div>
            <div className="flex flex-col justify-between gap-4 p-7 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-medium text-[#9A743B]">
                  All You Can Eat · Happy Hour · Private Dining Room
                </p>
                <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#171310]">
                  Family-Based Indoor &amp; Outdoor Seating
                </h3>
                <p className="mt-1.5 max-w-xl text-sm text-[#5C5349]">
                  Spacious outdoor garden tables for weekend family lunches, celebratory private
                  dining rooms, and relaxed weekday meetings.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onReserveTable('Family / Private Dining Room Inquiry')}
                className="rounded-md border border-[#171310] px-5 py-2.5 text-sm font-medium text-[#171310] transition-colors duration-150 hover:bg-[#171310] hover:text-[#FBF9F5] whitespace-nowrap shrink-0"
              >
                Book Private Dining
              </button>
            </div>
          </div>
        </div>

        {/* Filtered Offerings Grid */}
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-lg border border-[#DFD6C7] bg-white p-6 transition-colors duration-150 hover:border-[#C59B5F]"
            >
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-xs font-semibold text-[#9A743B]">{item.categoryLabel}</p>
                  {typeof item.priceKes === 'number' && (
                    <span className="text-xs font-semibold tabular-nums text-[#171310]">
                      KES {item.priceKes.toLocaleString()}
                    </span>
                  )}
                </div>
                <h3 className="mt-2 font-display text-2xl font-semibold text-[#171310]">
                  {item.name}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#5C5349]">
                  {item.description}
                </p>
              </div>
              <div className="mt-5 border-t border-[#F3EFE8] pt-3.5 text-xs font-medium text-[#5C5349]">
                {item.servingNote}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
