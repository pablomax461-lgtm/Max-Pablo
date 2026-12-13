import { ExternalLink, MapPin, Star } from 'lucide-react';
import {
  GUEST_TESTIMONIALS,
  POPULAR_HOURS_WINDOWS,
  VENUE_INFO,
} from '../data/venueData';

export function LocationVisitSection() {
  return (
    <section id="visit" className="border-t border-[#E5DDD0] bg-[#F3EFE8] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Location & Directions */}
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold tracking-wider text-[#9A743B]">
              05 · Concierge, Location &amp; Guest Reviews
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#171310] text-balance sm:text-5xl">
              Find Us Along Kangundo Road, Nairobi
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#5C5349]">
              Conveniently situated along Kangundo Road on the way toward Njiru near Kayole
              Junction, right adjacent to Headquarters Villas — with free secure on-site parking
              and 24-hour entry.
            </p>

            <div className="mt-8 rounded-lg border border-[#DFD6C7] bg-white p-6">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#8B1A1A]" aria-hidden="true" />
                <div>
                  <h3 className="font-display text-xl font-semibold text-[#171310]">
                    {VENUE_INFO.addressLine}
                  </h3>
                  <p className="mt-1 text-sm text-[#5C5349]">{VENUE_INFO.landmarkLine}</p>
                  <p className="mt-2 text-xs font-medium text-[#171310]">
                    {VENUE_INFO.hoursSummary} · {VENUE_INFO.typicalStay}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3 border-t border-[#F3EFE8] pt-5">
                <a
                  href={VENUE_INFO.mapsSearchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#171310] px-4 py-2 text-sm font-medium text-[#FBF9F5] transition-colors hover:bg-[#2B241E] whitespace-nowrap"
                >
                  <span>Open in Google Maps</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href={VENUE_INFO.wazeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-[#DFD6C7] bg-[#FBF9F5] px-4 py-2 text-sm font-medium text-[#171310] transition-colors hover:border-[#171310] whitespace-nowrap"
                >
                  <span>Drive with Waze</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Social Proof & Guest Voices */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {GUEST_TESTIMONIALS.map((item) => (
                <article
                  key={item.author}
                  className="rounded-lg border border-[#DFD6C7] bg-white p-5"
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#9A743B]">
                    <Star className="h-3.5 w-3.5 fill-[#C59B5F] text-[#C59B5F]" aria-hidden="true" />
                    <span>{item.context}</span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#5C5349]">
                    “{item.quote}”
                  </p>
                  <p className="mt-3 text-xs font-semibold text-[#171310]">{item.author}</p>
                </article>
              ))}
            </div>
          </div>

          {/* 24/7 Rhythm & Busy Times Guide */}
          <div className="lg:col-span-6">
            <div className="flex h-full flex-col justify-between rounded-lg border border-[#DFD6C7] bg-white p-6 sm:p-8">
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#F3EFE8] pb-4">
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-[#171310]">
                      Daily Rhythm &amp; Popular Times
                    </h3>
                    <p className="mt-1 text-sm text-[#5C5349]">
                      Open 24 hours Sunday through Saturday · Peak dinner wait up to 15 mins
                    </p>
                  </div>
                  <span className="text-xs font-semibold tabular-nums text-[#8B1A1A]">
                    {VENUE_INFO.googleRating} ★ · {VENUE_INFO.googleReviewCount} Reviews
                  </span>
                </div>

                <div className="mt-6 space-y-5">
                  {POPULAR_HOURS_WINDOWS.map((slot) => (
                    <div key={slot.label}>
                      <div className="flex items-baseline justify-between gap-4 text-sm">
                        <span className="font-semibold text-[#171310]">{slot.label}</span>
                        <span className="text-xs font-medium tabular-nums text-[#5C5349]">
                          {slot.window}
                        </span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#EFE9DF]">
                        <div
                          className="h-full rounded-full bg-[#8B1A1A]"
                          style={{ width: `${slot.level}%` }}
                        />
                      </div>
                      <p className="mt-1.5 text-xs text-[#5C5349]">{slot.vibe}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#F3EFE8] pt-5 text-xs text-[#5C5349]">
                <span>Instagram: {VENUE_INFO.instagramHandle}</span>
                <span>Facebook: Red Square Villas ({VENUE_INFO.facebookFollowers} followers)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
