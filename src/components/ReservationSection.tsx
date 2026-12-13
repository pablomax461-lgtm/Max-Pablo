import { useEffect, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { CheckCircle2, Phone } from 'lucide-react';
import { LiveVenueSettings } from '../hooks/useVenueCatalog';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

export type BookingKind = 'table' | 'room';

interface ReservationSectionProps {
  settings: LiveVenueSettings;
  selectedKind: BookingKind;
  prefilledSubject: string;
  onKindChange: (kind: BookingKind) => void;
}

interface SubmittedInquiry {
  referenceCode: string;
  kind: BookingKind;
  fullName: string;
  phone: string;
  checkInDate: string;
  checkOutDate: string;
  guests: string;
  subject: string;
}

function getTodayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getTomorrowIso(): string {
  const now = new Date();
  now.setDate(now.getDate() + 1);
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function ReservationSection({
  settings,
  selectedKind,
  prefilledSubject,
  onKindChange,
}: ReservationSectionProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [checkInDate, setCheckInDate] = useState(getTodayIso());
  const [checkOutDate, setCheckOutDate] = useState(getTomorrowIso());
  const [arrivalTime, setArrivalTime] = useState('19:30');
  const [guests, setGuests] = useState('4');
  const [subject, setSubject] = useState(prefilledSubject);
  const [notes, setNotes] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<SubmittedInquiry | null>(null);

  useEffect(() => {
    if (prefilledSubject) {
      setSubject(prefilledSubject);
      setSubmitted(null);
    }
  }, [prefilledSubject]);

  const validatePhone = (value: string): boolean => {
    const cleaned = value.replace(/[\s()-]/g, '');
    return /^(\+?254|0)[17]\d{8}$/.test(cleaned) || cleaned.length >= 9;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!fullName.trim()) {
      setErrorMessage('Please enter your name so our host team can prepare for you.');
      return;
    }

    if (!validatePhone(phone)) {
      setErrorMessage('Please enter a valid Kenyan or international phone number (e.g. 0745 230 209).');
      return;
    }

    if (selectedKind === 'room' && checkOutDate <= checkInDate) {
      setErrorMessage('Check-out date must be after your check-in date (check-in starts at 14:00).');
      return;
    }

    const randomNum = Math.floor(100000 + Math.random() * 900000);
    const referenceCode = `RSV-${randomNum}`;
    const cleanSubject =
      subject.trim().slice(0, 140) ||
      (selectedKind === 'room' ? 'Villa Room Stay Inquiry' : 'Restaurant / Skybar Table');
    const cleanName = fullName.trim().slice(0, 100);
    const cleanPhone = phone.trim().slice(0, 30);
    const cleanNotes = notes.trim().slice(0, 500);
    const docId = `${referenceCode}-${Date.now()}`;

    setSubmitting(true);
    try {
      const payload: Record<string, unknown> = {
        referenceCode,
        kind: selectedKind,
        fullName: cleanName,
        phone: cleanPhone,
        checkInDate,
        guests,
        subject: cleanSubject,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (selectedKind === 'room') {
        payload.checkOutDate = checkOutDate;
      } else {
        payload.arrivalTime = arrivalTime;
      }
      if (cleanNotes) {
        payload.notes = cleanNotes;
      }

      await setDoc(doc(db, 'reservations', docId), payload);

      setSubmitted({
        referenceCode,
        kind: selectedKind,
        fullName: cleanName,
        phone: cleanPhone,
        checkInDate,
        checkOutDate,
        guests,
        subject: cleanSubject,
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `reservations/${docId}`);
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappText = submitted
    ? encodeURIComponent(
        `Hello Red Square Villas (${submitted.referenceCode}), I would like to confirm my ${
          submitted.kind === 'room' ? 'room stay' : 'table/lounge booking'
        }: ${submitted.subject} for ${submitted.guests} guest(s) on ${submitted.checkInDate}${
          submitted.kind === 'room' ? ` to ${submitted.checkOutDate}` : ` at ${arrivalTime}`
        }. Name: ${submitted.fullName}, Phone: ${submitted.phone}.`
      )
    : '';

  return (
    <section id="reserve" className="border-t border-[#E5DDD0] bg-[#FBF9F5] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Direct Hospitality Desk */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-wider text-[#9A743B]">
              04 · Reservations &amp; Direct Rates
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#171310] text-balance sm:text-5xl">
              Reserve a Table, VIP Lounge, or Suite
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#5C5349]">
              Peak evening hours and matchdays fill quickly with up to a 15-minute wait for
              walk-ins. Reserve ahead for guaranteed seating, private dining, or same-day hotel
              check-in from 14:00.
            </p>

            <div className="mt-8 space-y-4 border-t border-[#DFD6C7] pt-6">
              <div>
                <p className="text-xs font-medium text-[#5C5349]">
                  24/7 Reception &amp; Concierge Desk
                </p>
                <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
                  <a
                    href={`tel:${settings.primaryPhoneDisplay.replace(/\s+/g, '')}`}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-[#171310] bg-white px-4 py-2.5 text-sm font-semibold tabular-nums text-[#171310] transition-colors hover:bg-[#171310] hover:text-[#FBF9F5] whitespace-nowrap"
                  >
                    <Phone className="h-4 w-4 text-[#9A743B]" aria-hidden="true" />
                    <span>Call {settings.primaryPhoneDisplay}</span>
                  </a>
                  <a
                    href={`tel:${settings.secondaryPhoneDisplay.replace(/\s+/g, '')}`}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-[#DFD6C7] bg-white px-4 py-2.5 text-sm font-semibold tabular-nums text-[#171310] transition-colors hover:border-[#171310] whitespace-nowrap"
                  >
                    <Phone className="h-4 w-4 text-[#9A743B]" aria-hidden="true" />
                    <span>Call {settings.secondaryPhoneDisplay}</span>
                  </a>
                </div>
              </div>

              <div className="pt-2 text-sm text-[#5C5349]">
                <p className="font-medium text-[#171310]">Property Highlights</p>
                <p className="mt-1">
                  Open 24 Hours · Hotel Check-in from 14:00 · Free Wi-Fi · Free Parking
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Booking Form */}
          <div className="rounded-lg border border-[#DFD6C7] bg-white p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFE9DF] pb-5">
              <div
                role="tablist"
                aria-label="Booking type"
                className="inline-flex rounded-md border border-[#DFD6C7] bg-[#F3EFE8] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedKind === 'table'}
                  onClick={() => {
                    onKindChange('table');
                    setSubmitted(null);
                  }}
                  className={`min-h-[38px] rounded px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    selectedKind === 'table'
                      ? 'bg-[#171310] text-[#FBF9F5]'
                      : 'text-[#5C5349] hover:text-[#171310]'
                  }`}
                >
                  Table / Skybar / VIP
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedKind === 'room'}
                  onClick={() => {
                    onKindChange('room');
                    setSubmitted(null);
                  }}
                  className={`min-h-[38px] rounded px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    selectedKind === 'room'
                      ? 'bg-[#171310] text-[#FBF9F5]'
                      : 'text-[#5C5349] hover:text-[#171310]'
                  }`}
                >
                  Suite &amp; Nightly Rates
                </button>
              </div>
              <span className="text-xs font-medium text-[#9A743B]">
                Immediate Guest Request
              </span>
            </div>

            {submitted ? (
              <div className="py-8">
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-0.5 h-6 w-6 shrink-0 text-[#15803D]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#15803D]">
                      Request Ready · Ref {submitted.referenceCode}
                    </p>
                    <h3 className="mt-1 font-display text-3xl font-semibold text-[#171310]">
                      Asante, {submitted.fullName}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#5C5349]">
                      Your {submitted.kind === 'room' ? 'suite availability inquiry' : 'table reservation'} for{' '}
                      <strong className="text-[#171310]">{submitted.guests} guest(s)</strong> ({submitted.subject}) on{' '}
                      <strong className="tabular-nums text-[#171310]">{submitted.checkInDate}</strong>
                      {submitted.kind === 'room'
                        ? ` to ${submitted.checkOutDate} (check-in from 14:00)`
                        : ` at ${arrivalTime}`}{' '}
                      has been received by our reception desk. You can also message us on WhatsApp
                      or call directly for immediate confirmation.
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={`https://wa.me/254745230209?text=${whatsappText}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#8B1A1A] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#6B1212] whitespace-nowrap"
                  >
                    Message via WhatsApp
                  </a>
                  <a
                    href={`tel:${settings.primaryPhoneDisplay.replace(/\s+/g, '')}`}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[#171310] px-5 py-2.5 text-sm font-medium text-[#171310] transition-colors hover:bg-[#171310] hover:text-white whitespace-nowrap"
                  >
                    Call {settings.primaryPhoneDisplay}
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmitted(null)}
                    className="inline-flex min-h-[44px] items-center justify-center px-3 py-2 text-sm font-medium text-[#5C5349] hover:text-[#171310] hover:underline"
                  >
                    Edit Request
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                {errorMessage && (
                  <div
                    role="alert"
                    className="rounded-md border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-sm font-medium text-[#8B1A1A]"
                  >
                    Error: {errorMessage}
                  </div>
                )}

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="guest-name"
                      className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#171310]"
                    >
                      Your Name
                    </label>
                    <input
                      id="guest-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Wanjiku Kamau"
                      className="mt-1.5 w-full rounded-md border border-[#DFD6C7] bg-[#FBF9F5] px-3.5 py-2.5 text-sm text-[#171310] placeholder:text-[#8C8277] focus:border-[#9A743B] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="guest-phone"
                      className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#171310]"
                    >
                      Phone / WhatsApp Number
                    </label>
                    <input
                      id="guest-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 0745 230 209"
                      className="mt-1.5 w-full rounded-md border border-[#DFD6C7] bg-[#FBF9F5] px-3.5 py-2.5 text-sm tabular-nums text-[#171310] placeholder:text-[#8C8277] focus:border-[#9A743B] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="booking-date"
                      className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#171310]"
                    >
                      {selectedKind === 'room' ? 'Check-In Date' : 'Date'}
                    </label>
                    <input
                      id="booking-date"
                      type="date"
                      value={checkInDate}
                      min={getTodayIso()}
                      onChange={(e) => setCheckInDate(e.target.value)}
                      className="mt-1.5 w-full rounded-md border border-[#DFD6C7] bg-[#FBF9F5] px-3.5 py-2.5 text-sm tabular-nums text-[#171310] focus:border-[#9A743B] focus:bg-white focus:outline-none"
                    />
                  </div>

                  {selectedKind === 'room' ? (
                    <div>
                      <label
                        htmlFor="checkout-date"
                        className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#171310]"
                      >
                        Check-Out Date
                      </label>
                      <input
                        id="checkout-date"
                        type="date"
                        value={checkOutDate}
                        min={checkInDate}
                        onChange={(e) => setCheckOutDate(e.target.value)}
                        className="mt-1.5 w-full rounded-md border border-[#DFD6C7] bg-[#FBF9F5] px-3.5 py-2.5 text-sm tabular-nums text-[#171310] focus:border-[#9A743B] focus:bg-white focus:outline-none"
                      />
                    </div>
                  ) : (
                    <div>
                      <label
                        htmlFor="arrival-time"
                        className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#171310]"
                      >
                        Arrival Time
                      </label>
                      <select
                        id="arrival-time"
                        value={arrivalTime}
                        onChange={(e) => setArrivalTime(e.target.value)}
                        className="mt-1.5 w-full rounded-md border border-[#DFD6C7] bg-[#FBF9F5] px-3.5 py-2.5 text-sm tabular-nums text-[#171310] focus:border-[#9A743B] focus:bg-white focus:outline-none"
                      >
                        <option value="12:30">12:30 (Lunch)</option>
                        <option value="14:00">14:00 (Afternoon)</option>
                        <option value="17:30">17:30 (Happy Hour)</option>
                        <option value="19:30">19:30 (Dinner / Match)</option>
                        <option value="21:00">21:00 (Skybar / Nightlife)</option>
                        <option value="23:30">23:30 (Late Night)</option>
                      </select>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="guest-count"
                      className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#171310]"
                    >
                      Guests
                    </label>
                    <select
                      id="guest-count"
                      value={guests}
                      onChange={(e) => setGuests(e.target.value)}
                      className="mt-1.5 w-full rounded-md border border-[#DFD6C7] bg-[#FBF9F5] px-3.5 py-2.5 text-sm tabular-nums text-[#171310] focus:border-[#9A743B] focus:bg-white focus:outline-none"
                    >
                      <option value="1">1 Guest</option>
                      <option value="2">2 Guests</option>
                      <option value="4">4 Guests</option>
                      <option value="6">6 Guests</option>
                      <option value="8+">8+ Group / Family</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="booking-subject"
                    className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#171310]"
                  >
                    {selectedKind === 'room' ? 'Preferred Suite Type' : 'Seating / Experience'}
                  </label>
                  <input
                    id="booking-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder={
                      selectedKind === 'room'
                        ? 'e.g. Deluxe Villa Suite or Family Stay'
                        : 'e.g. 3rd Floor Skybar, Garden Patio, or Private Dining Room'
                    }
                    className="mt-1.5 w-full rounded-md border border-[#DFD6C7] bg-[#FBF9F5] px-3.5 py-2.5 text-sm text-[#171310] placeholder:text-[#8C8277] focus:border-[#9A743B] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="booking-notes"
                    className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#171310]"
                  >
                    Special Requests (Optional)
                  </label>
                  <textarea
                    id="booking-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Pre-order Mbuzi Choma, celebration table setup, or late-night check-in..."
                    className="mt-1.5 w-full rounded-md border border-[#DFD6C7] bg-[#FBF9F5] px-3.5 py-2 text-sm text-[#171310] placeholder:text-[#8C8277] focus:border-[#9A743B] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <span className="text-xs text-[#5C5349]">
                    {selectedKind === 'room'
                      ? 'Hotel check-in begins at 14:00 · Free Wi-Fi & parking included'
                      : 'Open 24/7 · Walk-ins welcome · Advance tables held 20 mins'}
                  </span>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="min-h-[44px] rounded-md bg-[#8B1A1A] px-6 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#6B1212] disabled:opacity-60 whitespace-nowrap shrink-0"
                  >
                    {submitting
                      ? 'Submitting...'
                      : selectedKind === 'room'
                        ? 'Request Suite Rate'
                        : 'Confirm Table Request'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
