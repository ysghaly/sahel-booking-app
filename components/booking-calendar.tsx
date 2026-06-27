"use client";

import { useMemo, useState } from "react";
import {
  WEEKDAY_LABELS,
  buildMonthGrid,
  formatDayAriaLabel,
  formatMonthYear,
  isBeforeDay,
  isSameDay,
  toDateKey,
} from "@/lib/calendar-utils";
import type { ProfileId } from "@/lib/profile";
import type { BookedDateEntry } from "@/lib/bookings";
import { getBookedDateAppearance } from "@/lib/profile-color";
import { BookingDetailsPanel } from "@/components/booking-details-panel";

type SubmitState = "idle" | "submitting" | "success" | "error";

type BookedDateInfo = Omit<BookedDateEntry, "date">;

function toBookedDatesMap(
  entries: BookedDateEntry[],
): Map<string, BookedDateInfo> {
  return new Map(
    entries.map((entry) => [
      entry.date,
      {
        bookerName: entry.bookerName,
        profileColor: entry.profileColor,
        bookedAt: entry.bookedAt,
        bookEntireChalet: entry.bookEntireChalet,
        bookerId: entry.bookerId,
      },
    ]),
  );
}

type BookingCalendarProps = {
  profileId: ProfileId;
  bookedDates: BookedDateEntry[];
  onBookedDatesChange: (entries: BookedDateEntry[]) => void;
};

const dayButtonClassName =
  "touch-manipulation select-none aspect-square min-h-11 rounded-lg text-sm font-medium transition-colors";

export function BookingCalendar({
  profileId,
  bookedDates: bookedDateEntries,
  onBookedDatesChange,
}: BookingCalendarProps) {
  const today = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDates, setSelectedDates] = useState<Set<string>>(new Set());
  const bookedDates = useMemo(
    () => toBookedDatesMap(bookedDateEntries),
    [bookedDateEntries],
  );
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);
  const [bookEntireChalet, setBookEntireChalet] = useState(false);
  const [activeBookedDateKey, setActiveBookedDateKey] = useState<string | null>(
    null,
  );

  const activeBookedDetails = activeBookedDateKey
    ? bookedDates.get(activeBookedDateKey)
    : undefined;

  const monthCells = useMemo(
    () => buildMonthGrid(viewYear, viewMonth),
    [viewYear, viewMonth],
  );

  const sortedSelectedDates = useMemo(
    () => Array.from(selectedDates).sort(),
    [selectedDates],
  );

  function goToPreviousMonth() {
    if (viewMonth === 0) {
      setViewYear((year) => year - 1);
      setViewMonth(11);
      return;
    }

    setViewMonth((month) => month - 1);
  }

  function goToNextMonth() {
    if (viewMonth === 11) {
      setViewYear((year) => year + 1);
      setViewMonth(0);
      return;
    }

    setViewMonth((month) => month + 1);
  }

  function toggleDate(date: Date) {
    if (isBeforeDay(date, today)) {
      return;
    }

    const key = toDateKey(date);

    if (bookedDates.has(key)) {
      return;
    }

    setSelectedDates((current) => {
      const next = new Set(current);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });

    setSubmitState("idle");
    setSubmitMessage(null);
  }

  async function handleSubmit() {
    if (sortedSelectedDates.length === 0) {
      return;
    }

    setSubmitState("submitting");
    setSubmitMessage(null);

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileId,
          dates: sortedSelectedDates,
          bookEntireChalet,
        }),
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const data = (await response.json()) as {
        booking: {
          bookerName: string;
          profileColor: string | null;
          bookEntireChalet: boolean;
          createdAt: string;
          dates: string[];
        };
      };

      const newEntries: BookedDateEntry[] = data.booking.dates.map((date) => ({
        date,
        bookerId: profileId,
        bookerName: data.booking.bookerName,
        profileColor: data.booking.profileColor,
        bookedAt: data.booking.createdAt,
        bookEntireChalet: data.booking.bookEntireChalet,
      }));

      onBookedDatesChange([...bookedDateEntries, ...newEntries]);
      setSelectedDates(new Set());
      setBookEntireChalet(false);
      setSubmitState("success");
      setSubmitMessage("Your selected dates were submitted.");
    } catch {
      setSubmitState("error");
      setSubmitMessage(
        "Could not submit dates.",
      );
    }
  }

  return (
    <>
      <div className="relative z-0 w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mb-6 flex items-center justify-between">
        <button
          type="button"
          onClick={goToPreviousMonth}
          aria-label="Previous month"
          className="inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-full border border-zinc-200 text-zinc-700 transition-colors hover:bg-zinc-100 active:scale-95 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-900"
        >
          ←
        </button>

        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          {formatMonthYear(viewYear, viewMonth)}
        </h2>

        <button
          type="button"
          onClick={goToNextMonth}
          aria-label="Next month"
          className="inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-full border border-zinc-200 text-zinc-700 transition-colors hover:bg-zinc-100 active:scale-95 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-900"
        >
          →
        </button>
      </div>

      <div className="mb-2 grid grid-cols-7 gap-1">
        {WEEKDAY_LABELS.map((label) => (
          <div
            key={label}
            className="py-2 text-center text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
          >
            {label}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {monthCells.map((date, index) => {
          if (!date) {
            return <div key={`empty-${index}`} aria-hidden className="aspect-square" />;
          }

          const dateKey = toDateKey(date);
          const isSelected = selectedDates.has(dateKey);
          const booking = bookedDates.get(dateKey);
          const isBooked = booking !== undefined;
          const isToday = isSameDay(date, today);
          const isPast = isBeforeDay(date, today);

          if (isBooked) {
            const appearance = getBookedDateAppearance(booking.profileColor);
            const isActive = activeBookedDateKey === dateKey;

            return (
              <button
                key={dateKey}
                type="button"
                title={`Booked by ${booking.bookerName}`}
                onClick={() => setActiveBookedDateKey(dateKey)}
                style={appearance.style}
                aria-label={`${formatDayAriaLabel(date)}, booked by ${booking.bookerName}. View booking details.`}
                className={[
                  "group relative flex cursor-pointer items-center justify-center",
                  dayButtonClassName,
                  appearance.className,
                  isActive
                    ? "ring-2 ring-zinc-900 ring-offset-2 ring-offset-white dark:ring-zinc-100 dark:ring-offset-zinc-950"
                    : "",
                  isToday && !isActive
                    ? "ring-2 ring-zinc-400 ring-offset-2 ring-offset-white dark:ring-zinc-500 dark:ring-offset-zinc-950"
                    : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {date.getDate()}
                <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-zinc-900 px-2 py-1 text-xs text-white sm:group-hover:block dark:bg-zinc-100 dark:text-zinc-900">
                  {booking.bookerName}
                </span>
              </button>
            );
          }

          return (
            <button
              key={dateKey}
              type="button"
              disabled={isPast}
              onClick={() => toggleDate(date)}
              aria-pressed={isSelected}
              aria-label={formatDayAriaLabel(date)}
              className={[
                dayButtonClassName,
                isPast
                  ? "cursor-not-allowed text-zinc-300 dark:text-zinc-700"
                  : "cursor-pointer hover:bg-zinc-100 active:bg-zinc-200 dark:hover:bg-zinc-900 dark:active:bg-zinc-800",
                isSelected
                  ? "bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                  : "text-zinc-800 dark:text-zinc-100",
                isToday && !isSelected
                  ? "ring-2 ring-zinc-400 ring-offset-2 ring-offset-white dark:ring-zinc-500 dark:ring-offset-zinc-950"
                  : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>


      {sortedSelectedDates.length > 0 && (
        <div className="mt-6 space-y-4 border-t border-zinc-200 pt-6 dark:border-zinc-800">
          <label className="flex cursor-pointer touch-manipulation items-center gap-3">
            <input
              type="checkbox"
              checked={bookEntireChalet}
              onChange={(event) => setBookEntireChalet(event.target.checked)}
              className="h-5 w-5 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-400 dark:border-zinc-600 dark:bg-zinc-950 dark:focus:ring-zinc-500"
            />
            <span className="text-sm text-zinc-800 dark:text-zinc-200">
              Book entire chalet?
            </span>
          </label>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitState === "submitting"}
            className="inline-flex h-12 w-full touch-manipulation items-center justify-center rounded-full bg-zinc-900 px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            {submitState === "submitting" ? "Submitting..." : "Submit dates"}
          </button>

          {submitMessage && (
            <p
              role="status"
              className={[
                "text-sm",
                submitState === "success"
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-red-600 dark:text-red-400",
              ].join(" ")}
            >
              {submitMessage}
            </p>
          )}
        </div>
      )}
      </div>

      {activeBookedDateKey && activeBookedDetails && (
        <BookingDetailsPanel
          dateKey={activeBookedDateKey}
          details={activeBookedDetails}
          onClose={() => setActiveBookedDateKey(null)}
        />
      )}
    </>
  );
}
