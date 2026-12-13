import { VENUE_IMAGES } from '../data/venueData';
import { LiveRoomTier } from '../hooks/useVenueCatalog';
import { ResilientImage } from './ResilientImage';

interface AccommodationSectionProps {
  rooms: LiveRoomTier[];
  onCheckRates: (roomName: string) => void;
}

export function AccommodationSection({ rooms, onCheckRates }: AccommodationSectionProps) {
  return (
    <section id="rooms" className="border-t border-[#E5DDD3] bg-[#F2EDE6] py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-stretch">
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="text-sm font-medium text-[#991B1B]">
                03. Hotel &amp; Villa Accommodation
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#171412] text-balance sm:text-4xl">
                Restful Guest Rooms Along Kangundo Road
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#574E46]">
                Whether you are staying overnight in Nairobi, visiting family around Njiru and
                Kayole Junction, or winding down after an evening at the skybar, our guest rooms
                deliver quiet comfort and attentive 24-hour hotelier service.
              </p>

              <dl className="mt-8 grid grid-cols-2 gap-6 border-y border-[#DFD5C9] py-6 sm:grid-cols-3">
                <div>
                  <dt className="text-xs font-medium text-[#574E46]">Check-In Time</dt>
                  <dd className="mt-1 font-display text-xl font-semibold tabular-nums text-[#171412]">
                    From 14:00
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-[#574E46]">Front Desk</dt>
                  <dd className="mt-1 font-display text-xl font-semibold tabular-nums text-[#171412]">
                    Open 24/7
                  </dd>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <dt className="text-xs font-medium text-[#574E46]">Included Amenities</dt>
                  <dd className="mt-1 text-sm font-semibold text-[#171412]">
                    Free Wi-Fi · Free Parking
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onCheckRates('Standard or Deluxe Room Inquiry')}
                className="rounded-lg bg-[#991B1B] px-5 py-3 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#7F1D1D] whitespace-nowrap shrink-0"
              >
                Check Room Availability &amp; Rates
              </button>
              <span className="text-xs text-[#574E46]">
                Direct rates confirmed via reception · No booking fees
              </span>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#DFD5C9] bg-white lg:col-span-6 flex items-center">
            <div className="aspect-[4/3] w-full overflow-hidden">
              <ResilientImage
                src={VENUE_IMAGES.guestSuite}
                alt="Red Square Villas Hotel Ltd. multi-level building along Kangundo Road with upper guest accommodation floors"
                fallbackTitle="Red Square Villas Hotel Ltd."
                className="h-full w-full object-cover object-[50%_51%]"
              />
            </div>
          </div>
        </div>

        {/* Room Options */}
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {rooms.map((room) => (
            <article
              key={room.id}
              className="flex flex-col justify-between rounded-xl border border-[#DFD5C9] bg-white p-6"
            >
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-xs font-medium text-[#574E46]">
                    {room.occupancy} · {room.checkInNote}
                  </p>
                  {room.nightlyRateKes > 0 && (
                    <span className="text-xs font-semibold tabular-nums text-[#991B1B] whitespace-nowrap">
                      KES {room.nightlyRateKes.toLocaleString()}/night
                    </span>
                  )}
                </div>
                <h3 className="mt-2 font-display text-xl font-semibold text-[#171412]">
                  {room.name}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#574E46]">
                  {room.description}
                </p>
                <ul className="mt-5 space-y-2 border-t border-[#F2EDE6] pt-4 text-xs font-medium text-[#171412]">
                  {room.highlights.map((feature) => (
                    <li key={feature} className="flex items-center gap-2">
                      <span className="text-[#991B1B]" aria-hidden="true">—</span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onCheckRates(room.name)}
                className="mt-6 w-full rounded-lg border border-[#171412] px-4 py-2.5 text-sm font-medium text-[#171412] transition-colors duration-150 hover:bg-[#171412] hover:text-white whitespace-nowrap"
              >
                Inquire Nightly Rate
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
