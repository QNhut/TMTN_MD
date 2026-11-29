import { useEffect, useMemo, useState } from 'react';
import { CalendarPlus, Clock, MapPin } from 'lucide-react';
import { motion } from 'motion/react';
import { INVITATION_DATA } from '../data/invitationData';
import { getCountdownState, padTwoDigits } from '../utils/countdown';
import { buildGoogleCalendarUrl, buildGoogleMapsUrl } from '../utils/rsvpValidation';

interface EventInfoSectionProps {
  reducedMotion: boolean;
}

export function EventInfoSection({ reducedMotion }: EventInfoSectionProps) {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [mapImageFailed, setMapImageFailed] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const countdown = useMemo(
    () => getCountdownState(nowMs, INVITATION_DATA.event.startIso, INVITATION_DATA.event.endIso),
    [nowMs],
  );

  const mapsUrl = useMemo(
    () => buildGoogleMapsUrl(INVITATION_DATA.event.mapsQuery),
    [],
  );

  const calendarUrl = useMemo(
    () =>
      buildGoogleCalendarUrl({
        title: INVITATION_DATA.event.calendarTitle,
        startUtc: INVITATION_DATA.event.calendarStartUtc,
        endUtc: INVITATION_DATA.event.calendarEndUtc,
        location: `${INVITATION_DATA.event.venueName}, ${INVITATION_DATA.event.venueAddress}`,
        details: INVITATION_DATA.event.calendarDetails,
      }),
    [],
  );

  const mapSlot = INVITATION_DATA.placeholders.map;
  const showMapPhoto = Boolean(mapSlot.imageUrl) && !mapImageFailed;

  const revealCard = (delay = 0) =>
    reducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.15 },
          transition: { duration: 0.42, delay, ease: [0.16, 1, 0.3, 1] as const },
        };

  return (
    <section
      id="event-info"
      aria-labelledby="event-info-heading"
      className="relative z-10 mx-auto w-full max-w-[1160px] scroll-mt-20 px-5 py-16 sm:px-8 sm:py-24"
    >
      {/* Section Header */}
      <motion.div {...revealCard(0)} className="mb-10 sm:mb-12 text-center">
        <p className="text-[11px] sm:text-xs font-medium tracking-[0.26em] uppercase text-[#E8B4C4]/85">
          {INVITATION_DATA.event.eyebrow}
        </p>
        <h2
          id="event-info-heading"
          className="mt-2.5 font-serif text-3xl sm:text-4xl font-normal text-[#F5F3F0] [text-wrap:balance]"
        >
          {INVITATION_DATA.event.heading}
        </h2>
      </motion.div>

      {/* Two Premium Navy Blue Cards */}
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-[0.86fr_1.14fr] lg:gap-8">
        {/* Card 1: Real-time Countdown */}
        <motion.div
          {...revealCard(0.06)}
          className="premium-card flex flex-col justify-between rounded-2xl border border-[#E8B4C4]/22 bg-[#121C30] p-7 sm:p-9 text-center shadow-[0_20px_50px_-22px_rgba(0,0,0,0.7)]"
        >
          <div className="flex flex-col items-center">
            <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#E8B4C4]/85">
              {INVITATION_DATA.event.countdownLabel}
            </p>
          </div>

          <div className="my-8 sm:my-10" data-testid="countdown-display">
            {countdown.status === 'upcoming' ? (
              <div
                role="timer"
                aria-live="off"
                aria-label={`Còn ${countdown.days} ngày, ${countdown.hours} giờ, ${countdown.minutes} phút, ${countdown.seconds} giây đến buổi lễ tốt nghiệp`}
                className="grid grid-cols-4 divide-x divide-[#E8B4C4]/15"
              >
                {[
                  { value: padTwoDigits(countdown.days), label: 'NGÀY' },
                  { value: padTwoDigits(countdown.hours), label: 'GIỜ' },
                  { value: padTwoDigits(countdown.minutes), label: 'PHÚT' },
                  { value: padTwoDigits(countdown.seconds), label: 'GIÂY' },
                ].map((unit) => (
                  <div key={unit.label} className="flex flex-col items-center px-1 sm:px-2">
                    <span className="font-serif text-[1.95rem] sm:text-[2.55rem] lg:text-[2.7rem] font-normal leading-none tracking-tight text-[#E8B4C4] tabular-nums">
                      {unit.value}
                    </span>
                    <span className="mt-3 text-[10px] sm:text-[11px] font-medium tracking-[0.16em] text-[#F5F3F0]/65">
                      {unit.label}
                    </span>
                  </div>
                ))}
              </div>
            ) : countdown.status === 'ongoing' ? (
              <div className="space-y-3 px-2">
                <p className="font-serif text-2xl sm:text-3xl text-[#E8B4C4]">
                  {INVITATION_DATA.event.ongoingTitle}
                </p>
                <p className="text-sm leading-relaxed text-[#F5F3F0]/80">
                  {INVITATION_DATA.event.ongoingDescription}
                </p>
              </div>
            ) : (
              <div className="space-y-3 px-2">
                <p className="font-serif text-2xl sm:text-3xl text-[#E8B4C4]">
                  {INVITATION_DATA.event.endedTitle}
                </p>
                <p className="text-sm leading-relaxed text-[#F5F3F0]/80">
                  {INVITATION_DATA.event.endedDescription}
                </p>
              </div>
            )}
          </div>

          <div className="border-t border-[#E8B4C4]/15 pt-5">
            <p className="inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-normal tracking-wide text-[#F5F3F0]/85">
              <Clock className="h-3.5 w-3.5 text-[#E8B4C4]" aria-hidden="true" />
              <span>{INVITATION_DATA.event.dateTimeBadge}</span>
            </p>
          </div>
        </motion.div>

        {/* Card 2: Venue Location & Map Placeholder */}
        <motion.div
          {...revealCard(0.14)}
          className="premium-card flex flex-col justify-between rounded-2xl border border-[#E8B4C4]/22 bg-[#121C30] p-7 sm:p-9 shadow-[0_20px_50px_-22px_rgba(0,0,0,0.7)]"
        >
          <div>
            <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#E8B4C4]/85">
              {INVITATION_DATA.event.venueLabel}
            </p>
            <h3 className="mt-2 font-serif text-2xl sm:text-[1.85rem] font-normal text-[#F5F3F0]">
              {INVITATION_DATA.event.venueName}
            </h3>
            <p className="mt-1.5 text-sm sm:text-[15px] text-[#F5F3F0]/78">
              {INVITATION_DATA.event.venueAddress}
            </p>

            {/* Venue Map Frame */}
            <div className="mt-6 overflow-hidden rounded-xl border border-[#E8B4C4]/35 bg-[#F7EDEA] aspect-[16/9] max-h-[210px] w-full">
              {showMapPhoto ? (
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Mở vị trí Nhà hát Hòa Bình trên Google Maps"
                  className="group relative block h-full w-full overflow-hidden"
                >
                  <img
                    src={mapSlot.imageUrl!}
                    alt={mapSlot.alt}
                    referrerPolicy="no-referrer"
                    onError={() => setMapImageFailed(true)}
                    className="h-full w-full object-cover object-[50%_22%] transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-black/15"
                  />
                </a>
              ) : (
                <div
                  data-testid="venue-map-placeholder"
                  className="relative flex h-full w-full flex-col items-center justify-center px-5 text-center text-[#54251A]"
                >
                  {/* Delicate architectural map grid hints */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-25"
                    style={{
                      backgroundImage:
                        'linear-gradient(to right, rgba(84,37,26,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(84,37,26,0.12) 1px, transparent 1px)',
                      backgroundSize: '36px 36px',
                    }}
                  />
                  <MapPin className="relative mb-2 h-5 w-5 text-[#9C2527]/75" aria-hidden="true" />
                  <p className="relative text-xs font-medium tracking-[0.18em] uppercase text-[#54251A]/85">
                    {mapSlot.desktopLabel}
                  </p>
                  <p className="relative mt-1.5 text-[11px] text-[#54251A]/60">
                    {mapSlot.desktopSizeHint}
                  </p>
                  <p className="relative mt-0.5 text-[11px] text-[#54251A]/48">
                    {mapSlot.positionNote}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* External Venue & Calendar Links */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-wine inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium whitespace-nowrap"
            >
              <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{INVITATION_DATA.event.mapsButtonLabel}</span>
            </a>

            <a
              href={calendarUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={INVITATION_DATA.event.calendarButtonLabel}
              className="btn-outline-navy inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium whitespace-nowrap"
            >
              <CalendarPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Thêm vào lịch</span>
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
