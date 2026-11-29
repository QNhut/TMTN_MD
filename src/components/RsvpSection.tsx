import { useState, type FormEvent } from 'react';
import { AlertCircle, Check, CheckCircle2, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { INVITATION_DATA } from '../data/invitationData';
import {
  validateRsvpPayload,
  type AttendanceStatus,
  type RsvpValidationErrors,
} from '../utils/rsvpValidation';
import { FallingLilyPetals, LilyCrest } from './LilyOrnament';

interface RsvpSectionProps {
  reducedMotion: boolean;
}

interface ConfirmedRsvp {
  name: string;
  attendance: AttendanceStatus;
}

export function RsvpSection({ reducedMotion }: RsvpSectionProps) {
  const [name, setName] = useState('');
  const [attendance, setAttendance] = useState<AttendanceStatus | null>('attending');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [fieldErrors, setFieldErrors] = useState<RsvpValidationErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedRsvp, setConfirmedRsvp] = useState<ConfirmedRsvp | null>(null);
  const [showPetals, setShowPetals] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    setServerError(null);
    const validation = validateRsvpPayload({ name, attendance, message });
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: validation.data.name,
          attendance: validation.data.attendance,
          message: validation.data.message,
          website,
        }),
      });

      const body = (await response.json().catch(() => null)) as
        | {
            ok?: boolean;
            error?: string;
            errors?: RsvpValidationErrors;
            rsvp?: { name: string; attendance: AttendanceStatus };
          }
        | null;

      if (!response.ok || !body?.ok || !body.rsvp) {
        if (body?.errors) {
          setFieldErrors(body.errors);
        }
        setServerError(
          body?.error ||
            'Không thể lưu xác nhận lúc này vì kết nối máy chủ gặp sự cố. Vui lòng thử lại sau.',
        );
        return;
      }

      setConfirmedRsvp({
        name: body.rsvp.name,
        attendance: body.rsvp.attendance,
      });
      setShowPetals(true);
      window.setTimeout(() => setShowPetals(false), 1850);
    } catch {
      setServerError(
        'Không thể kết nối đến máy chủ để lưu xác nhận. Vui lòng kiểm tra kết nối mạng và thử lại.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForAnotherGuest = () => {
    setConfirmedRsvp(null);
    setName('');
    setAttendance('attending');
    setMessage('');
    setFieldErrors({});
    setServerError(null);
  };

  const revealProps = reducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 18 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.15 },
        transition: { duration: 0.42, ease: [0.16, 1, 0.3, 1] as const },
      };

  return (
    <section
      id="rsvp"
      aria-labelledby="rsvp-heading"
      className="relative z-10 mx-auto w-full max-w-[1160px] scroll-mt-20 px-5 py-16 sm:px-8 sm:py-24"
    >
      {/* Header */}
      <motion.div {...revealProps} className="mb-10 text-center">
        <p className="text-[11px] sm:text-xs font-medium tracking-[0.26em] uppercase text-[#E8B4C4]/85">
          {INVITATION_DATA.rsvp.eyebrow}
        </p>
        <h2
          id="rsvp-heading"
          className="mt-2.5 font-serif text-3xl sm:text-4xl font-normal text-[#F5F3F0] [text-wrap:balance]"
        >
          {INVITATION_DATA.rsvp.heading}
        </h2>
      </motion.div>

      {/* Navy Blue RSVP Card */}
      <motion.div
        {...revealProps}
        className="relative mx-auto w-full max-w-[680px] overflow-hidden rounded-2xl border border-[#E8B4C4]/22 bg-[#121C30] p-6 sm:p-10 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.78)]"
      >
        <FallingLilyPetals active={showPetals} reducedMotion={reducedMotion} />

        {confirmedRsvp ? (
          <motion.div
            data-testid="rsvp-confirmation"
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex flex-col items-center py-6 text-center"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#E8B4C4]/40 bg-[#9C2527]/30 text-[#E8B4C4]">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>

            <LilyCrest className="mb-3 h-6 w-24 text-[#E8B4C4]/70" />

            <h3 className="font-serif text-2xl sm:text-[1.75rem] font-normal text-[#F5F3F0]">
              {confirmedRsvp.attendance === 'attending'
                ? INVITATION_DATA.rsvp.thankYouAttendingTitle
                : INVITATION_DATA.rsvp.thankYouDeclinedTitle}
            </h3>

            <p className="mt-3 text-sm font-medium text-[#E8B4C4]">
              {confirmedRsvp.name} ·{' '}
              {confirmedRsvp.attendance === 'attending'
                ? INVITATION_DATA.rsvp.attendingOption
                : INVITATION_DATA.rsvp.declinedOption}
            </p>

            <p className="mt-4 max-w-md text-sm sm:text-[15px] leading-relaxed text-[#F5F3F0]/80">
              {confirmedRsvp.attendance === 'attending'
                ? INVITATION_DATA.rsvp.thankYouAttendingBody
                : INVITATION_DATA.rsvp.thankYouDeclinedBody}
            </p>

            <button
              type="button"
              onClick={handleResetForAnotherGuest}
              className="btn-outline-navy mt-8 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full px-6 py-2.5 text-xs sm:text-sm font-medium whitespace-nowrap"
            >
              Gửi xác nhận cho khách mời khác
            </button>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="relative z-10 space-y-6">
            {/* Invisible honeypot field to block automated spam bots */}
            <div aria-hidden="true" className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0">
              <label htmlFor="rsvp-website">Website</label>
              <input
                id="rsvp-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            {/* Guest Full Name */}
            <div>
              <label
                htmlFor="rsvp-name"
                className="mb-2 block text-sm font-medium text-[#F5F3F0]/90"
              >
                {INVITATION_DATA.rsvp.nameLabel}
                <span className="ml-1 text-[#E8B4C4]" aria-hidden="true">
                  *
                </span>
              </label>
              <input
                id="rsvp-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                maxLength={100}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (fieldErrors.name) {
                    setFieldErrors((prev) => ({ ...prev, name: undefined }));
                  }
                  if (serverError) setServerError(null);
                }}
                placeholder={INVITATION_DATA.rsvp.namePlaceholder}
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? 'rsvp-name-error' : undefined}
                className="min-h-[48px] w-full rounded-xl border border-[#E8B4C4]/25 bg-[#0D1525] px-4 py-3 text-sm sm:text-[15px] text-[#F5F3F0] placeholder:text-[#F5F3F0]/40 transition-colors focus:border-[#E8B4C4]/70 focus:outline-none"
              />
              {fieldErrors.name && (
                <p id="rsvp-name-error" role="alert" className="mt-2 flex items-center gap-1.5 text-xs text-[#E8B4C4]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{fieldErrors.name}</span>
                </p>
              )}
            </div>

            {/* Attendance Choice */}
            <fieldset>
              <legend className="mb-2.5 block text-sm font-medium text-[#F5F3F0]/90">
                {INVITATION_DATA.rsvp.attendanceLabel}
                <span className="ml-1 text-[#E8B4C4]" aria-hidden="true">
                  *
                </span>
              </legend>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {(
                  [
                    {
                      value: 'attending' as const,
                      label: INVITATION_DATA.rsvp.attendingOption,
                    },
                    {
                      value: 'declined' as const,
                      label: INVITATION_DATA.rsvp.declinedOption,
                    },
                  ] as const
                ).map((option) => {
                  const selected = attendance === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => {
                        setAttendance(option.value);
                        if (fieldErrors.attendance) {
                          setFieldErrors((prev) => ({ ...prev, attendance: undefined }));
                        }
                        if (serverError) setServerError(null);
                      }}
                      className={`inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-full border px-5 py-3 text-sm font-medium whitespace-nowrap transition-all duration-150 ${
                        selected
                          ? 'border-[#B33235] bg-[#9C2527] text-[#F5F3F0] shadow-[0_8px_22px_-8px_rgba(179,50,53,0.65)]'
                          : 'border-[#E8B4C4]/30 bg-transparent text-[#F5F3F0]/82 hover:border-[#E8B4C4]/65 hover:bg-[#E8B4C4]/8'
                      }`}
                    >
                      {selected && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                      <span>{option.label}</span>
                    </button>
                  );
                })}
              </div>

              {fieldErrors.attendance && (
                <p role="alert" className="mt-2 flex items-center gap-1.5 text-xs text-[#E8B4C4]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{fieldErrors.attendance}</span>
                </p>
              )}
            </fieldset>

            {/* Optional Message */}
            <div>
              <div className="mb-2 flex items-baseline justify-between gap-4">
                <label
                  htmlFor="rsvp-message"
                  className="block text-sm font-medium text-[#F5F3F0]/90"
                >
                  {INVITATION_DATA.rsvp.messageLabel}
                </label>
                <span className="text-xs text-[#F5F3F0]/55 tabular-nums">
                  {message.length} / {INVITATION_DATA.rsvp.maxMessageLength}
                </span>
              </div>
              <textarea
                id="rsvp-message"
                name="message"
                rows={4}
                maxLength={INVITATION_DATA.rsvp.maxMessageLength}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (fieldErrors.message) {
                    setFieldErrors((prev) => ({ ...prev, message: undefined }));
                  }
                }}
                placeholder={INVITATION_DATA.rsvp.messagePlaceholder}
                aria-invalid={Boolean(fieldErrors.message)}
                aria-describedby={fieldErrors.message ? 'rsvp-message-error' : undefined}
                className="w-full resize-none rounded-xl border border-[#E8B4C4]/25 bg-[#0D1525] px-4 py-3 text-sm sm:text-[15px] leading-relaxed text-[#F5F3F0] placeholder:text-[#F5F3F0]/40 transition-colors focus:border-[#E8B4C4]/70 focus:outline-none"
              />
              {fieldErrors.message && (
                <p id="rsvp-message-error" role="alert" className="mt-2 flex items-center gap-1.5 text-xs text-[#E8B4C4]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{fieldErrors.message}</span>
                </p>
              )}
            </div>

            {/* Honest Backend Error / Duplicate Notice */}
            {serverError && (
              <div
                role="alert"
                data-testid="rsvp-server-error"
                className="flex items-start gap-2.5 rounded-xl border border-[#E8B4C4]/40 bg-[#9C2527]/22 px-4 py-3 text-sm text-[#F7EDEA]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E8B4C4]" aria-hidden="true" />
                <span>{serverError}</span>
              </div>
            )}

            {/* Submit Button */}
            <div className="pt-1">
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-wine inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-full px-8 py-3.5 text-sm font-medium tracking-wide whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting && (
                  <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
                )}
                <span>
                  {isSubmitting
                    ? INVITATION_DATA.rsvp.submittingLabel
                    : INVITATION_DATA.rsvp.submitLabel}
                </span>
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </section>
  );
}
