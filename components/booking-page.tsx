"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { ProfileGate } from "@/components/profile-gate";
import { ProfileMenu } from "@/components/profile-menu";
import { ProfileColorLegend } from "@/components/profile-color-legend";
import type { ProfileId } from "@/lib/profile";
import type { BookedDateEntry } from "@/lib/bookings";
import type { BookerSummary } from "@/lib/bookers";

const BookingCalendar = dynamic(
  () =>
    import("@/components/booking-calendar").then((module) => ({
      default: module.BookingCalendar,
    })),
  {
    ssr: false,
    loading: () => (
      <div
        aria-busy="true"
        aria-label="Loading calendar"
        className="flex h-[420px] w-full max-w-lg items-center justify-center rounded-2xl border border-zinc-200 bg-white text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400"
      >
        Loading calendar…
      </div>
    ),
  },
);

type BookingPageProps = {
  initialProfile: ProfileId | null;
  initialBookedDates: BookedDateEntry[];
  initialBookers: BookerSummary[];
};

export function BookingPage({
  initialProfile,
  initialBookedDates,
  initialBookers,
}: BookingPageProps) {
  const [bookedDates, setBookedDates] = useState(initialBookedDates);
  const [bookers, setBookers] = useState(initialBookers);

  const handleProfileColorChange = useCallback(
    (profileId: ProfileId, profileColor: string | null) => {
      setBookedDates((current) =>
        current.map((entry) =>
          entry.bookerId === profileId ? { ...entry, profileColor } : entry,
        ),
      );
      setBookers((current) =>
        current.map((booker) =>
          booker.id === profileId ? { ...booker, profileColor } : booker,
        ),
      );
    },
    [],
  );

  const handleBookedDatesChange = useCallback((entries: BookedDateEntry[]) => {
    setBookedDates(entries);
  }, []);

  return (
    <ProfileGate initialProfile={initialProfile}>
      {(profileId, switchProfile) => (
        <div className="relative flex flex-1 flex-col items-center bg-zinc-50 px-4 pb-8 pt-6 sm:py-12 dark:bg-black">
          <ProfileMenu
            profileId={profileId}
            onSwitch={switchProfile}
            onProfileColorChange={handleProfileColorChange}
          />

          <main className="relative z-0 flex w-full max-w-3xl flex-col items-center gap-6 sm:gap-8">
            <ProfileColorLegend bookers={bookers} />

            <div className="text-center pt-12 sm:pt-0">
              <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                Book your dates for Sahel
              </h1>
              <p className="mt-2 max-w-md text-zinc-600 dark:text-zinc-400">
                Select one or more days on the calendar, then submit your choices.
              </p>
            </div>

            <BookingCalendar
              profileId={profileId}
              bookedDates={bookedDates}
              onBookedDatesChange={handleBookedDatesChange}
            />
          </main>
        </div>
      )}
    </ProfileGate>
  );
}
