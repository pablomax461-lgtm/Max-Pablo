import { VENUE_INFO } from '../data/venueData';
import { LiveVenueSettings } from '../hooks/useVenueCatalog';

interface FooterProps {
  settings: LiveVenueSettings;
  onOpenAdmin: () => void;
}

export function Footer({ settings, onOpenAdmin }: FooterProps) {
  return (
    <footer className="border-t border-[#2A231E] bg-[#0C0A09] py-14 text-[#CEC5B8]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-12 md:items-start">
          <div className="md:col-span-5">
            <p className="font-display text-2xl font-semibold text-[#FBF9F5]">
              {settings.name}
            </p>
            <p className="mt-2.5 max-w-sm text-sm leading-relaxed text-[#A99E90]">
              Natural and fresh food, 3rd floor rooftop skybar, VIP lounges, live Rhumba nights,
              and boutique accommodation in Nairobi.
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-semibold tracking-wider text-[#DFBE87]">Explore</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <a href="#dining" className="hover:text-[#FBF9F5] hover:underline hover:underline-offset-4">
                  Dining &amp; Nyama Choma
                </a>
              </li>
              <li>
                <a href="#skybar" className="hover:text-[#FBF9F5] hover:underline hover:underline-offset-4">
                  3rd Floor Skybar &amp; Nights
                </a>
              </li>
              <li>
                <a href="#rooms" className="hover:text-[#FBF9F5] hover:underline hover:underline-offset-4">
                  Suites &amp; Stay
                </a>
              </li>
              <li>
                <a href="#reserve" className="hover:text-[#FBF9F5] hover:underline hover:underline-offset-4">
                  Book Table or Stay
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs font-semibold tracking-wider text-[#DFBE87]">Visit &amp; Contact</p>
            <div className="mt-3 space-y-1.5 text-sm text-[#A99E90]">
              <p className="text-[#FBF9F5]">{settings.addressLine}</p>
              <p>{settings.landmarkLine}</p>
              <p className="pt-1 tabular-nums text-[#FBF9F5]">
                <a href={`tel:${VENUE_INFO.primaryPhoneTel}`} className="hover:underline">
                  {settings.primaryPhoneDisplay}
                </a>
                {' · '}
                <a href={`tel:${VENUE_INFO.secondaryPhoneTel}`} className="hover:underline">
                  {settings.secondaryPhoneDisplay}
                </a>
              </p>
              <p className="pt-1 text-xs">{settings.hoursSummary}</p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#2A231E] pt-6 text-xs text-[#8D8275]">
          <p>© {new Date().getFullYear()} Red Square Villas Ltd. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <span>
              {settings.googleRating} ★ ({settings.googleReviewCount} Google reviews) · Free Wi-Fi · Free Parking
            </span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="font-medium text-[#DFBE87] hover:text-white hover:underline hover:underline-offset-4"
            >
              Owner &amp; Admin Portal
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
