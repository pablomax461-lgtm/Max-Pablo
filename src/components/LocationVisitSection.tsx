import { ExternalLink, MapPin, Star } from 'lucide-react';
import {
  GUEST_TESTIMONIALS,
  POPULAR_HOURS_WINDOWS,
  VENUE_INFO,
} from '../data/venueData';

export function LocationVisitSection() {
  return (
    <section id="visit" className="border-t border-[#E5DDD3] bg-[#F2EDE6] py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Location & Directions */}
          <div className="lg:col-span-6">
            <p className="text-sm font-medium text-[#991B1B]">
              05. Location, Hours &amp; Guest Reviews
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#171412] text-balance sm:text-4xl">
              Find Us Along Kangundo Road, Nairobi
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#574E46]">
              Conveniently situated along Kangundo Road on the way toward Njiru near Kayole
              Junction, right adjacent to Headquarters Villas — with free secure on-site parking
              and 24-hour entry.
            </p>

            <div className="mt-8 rounded-xl border border-[#DFD5C9] bg-white p-6">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#991B1B]" aria-hidden="true" />
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#171412]">
                    {VENUE_INFO.addressLine}
                  </h3>
                  <p className="mt-1 text-sm text-[#574E46]">{VENUE_INFO.landmarkLine}</p>
                  <p className="mt-2 text-xs font-medium text-[#171412]">
                    {VENUE_INFO.hoursSummary} · {VENUE_INFO.typicalStay}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3 border-t border-[#F2EDE6] pt-5">
                <a
                  href={VENUE_INFO.mapsSearchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#171412] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#2E2823] whitespace-nowrap"
                >
                  <span>Open in Google Maps</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href={VENUE_INFO.wazeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#D6CEC5] bg-[#FAF8F5] px-4 py-2 text-sm font-medium text-[#171412] transition-colors hover:border-[#171412] whitespace-nowrap"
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
                  className="rounded-xl border border-[#DFD5C9] bg-white p-5"
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#991B1B]">
                    <Star className="h-3.5 w-3.5 fill-[#D97706] text-[#D97706]" aria-hidden="true" />
                    <span>{item.context}</span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#574E46]">
                    “{item.quote}”
                  </p>
                  <p className="mt-3 text-xs font-semibold text-[#171412]">{item.author}</p>
                </article>
              ))}
            </div>
          </div>

          {/* 24/7 Rhythm & Busy Times Guide */}
          <div className="lg:col-span-6">
            <div className="h-full rounded-xl border border-[#DFD5C9] bg-white p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#F2EDE6] pb-4">
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-[#171412]">
                      Daily Rhythm &amp; Popular Times
                    </h3>
                    <p className="mt-1 text-sm text-[#574E46]">
                      Open 24 hours Sunday through Saturday · Peak dinner wait up to 15 mins
                    </p>
                  </div>
                  <span className="text-xs font-semibold tabular-nums text-[#991B1B]">
                    {VENUE_INFO.googleRating} ★ · {VENUE_INFO.googleReviewCount} Reviews
                  </span>
                </div>

                <div className="mt-6 space-y-5">
                  {POPULAR_HOURS_WINDOWS.map((slot) => (
                    <div key={slot.label}>
                      <div className="flex items-baseline justify-between gap-4 text-sm">
                        <span className="font-semibold text-[#171412]">{slot.label}</span>
                        <span className="text-xs font-medium tabular-nums text-[#574E46]">
                          {slot.window}
                        </span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#EFEAE2]">
                        <div
                          className="h-full rounded-full bg-[#991B1B]"
                          style={{ width: `${slot.level}%` }}
                        />
                      </div>
                      <p className="mt-1.5 text-xs text-[#574E46]">{slot.vibe}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 border-t border-[#F2EDE6] pt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#574E46]">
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
