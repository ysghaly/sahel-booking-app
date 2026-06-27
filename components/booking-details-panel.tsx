"use client";

import { useEffect } from "react";
import { formatSelectedDate } from "@/lib/calendar-utils";
import type { BookedDateEntry } from "@/lib/bookings";

type BookingDetailsPanelProps = {
  dateKey: string;
  details: Omit<BookedDateEntry, "date">;
  onClose: () => void;
};

function formatBookedAt(isoDate: string): string {
  return new Date(isoDate).toLocaleString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function BookingDetailsPanel({
  dateKey,
  details,
  onClose,
}: BookingDetailsPanelProps) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <>
      <button
        type="button"
        aria-label="Close booking details"
        onClick={onClose}
        className="fixed inset-0 z-40 touch-manipulation bg-black/30 sm:bg-black/20"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-details-title"
        className="fixed inset-x-0 bottom-0 z-50 flex max-h-[88dvh] w-full touch-manipulation flex-col rounded-t-2xl border-t border-zinc-200 bg-white shadow-xl sm:inset-x-auto sm:inset-y-0 sm:right-0 sm:max-h-none sm:max-w-sm sm:rounded-none sm:border-t-0 sm:border-l dark:border-zinc-800 dark:bg-zinc-950"
      >
        <div
          aria-hidden
          className="mx-auto mt-3 h-1.5 w-12 shrink-0 rounded-full bg-zinc-300 dark:bg-zinc-700 sm:hidden"
        />

        <div className="flex shrink-0 items-center justify-between border-b border-zinc-200 px-4 py-4 sm:px-5 dark:border-zinc-800">
          <h2
            id="booking-details-title"
            className="text-lg font-semibold text-zinc-900 dark:text-zinc-50"
          >
            Booking details
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-full text-2xl leading-none text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800 active:scale-95 dark:hover:bg-zinc-900 dark:hover:text-zinc-200"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-5 sm:py-6">
          <dl className="flex flex-col gap-5 sm:gap-6">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                Date
              </dt>
              <dd className="mt-1 text-base font-medium text-zinc-900 dark:text-zinc-50">
                {formatSelectedDate(dateKey)}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                Booked by
              </dt>
              <dd className="mt-1 text-base font-medium break-words text-zinc-900 dark:text-zinc-50">
                {details.bookerName}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                Booked on
              </dt>
              <dd className="mt-1 text-sm break-words text-zinc-700 dark:text-zinc-300">
                {formatBookedAt(details.bookedAt)}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                Entire chalet
              </dt>
              <dd className="mt-1 text-sm text-zinc-700 dark:text-zinc-300">
                {details.bookEntireChalet ? "Yes" : "No"}
              </dd>
            </div>
          </dl>
        </div>

        <div className="shrink-0 border-t border-zinc-200 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] sm:hidden dark:border-zinc-800">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-12 w-full touch-manipulation items-center justify-center rounded-full border border-zinc-200 bg-white text-sm font-medium text-zinc-800 transition-colors active:scale-[0.99] dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          >
            Close
          </button>
        </div>
      </aside>
    </>
  );
}
