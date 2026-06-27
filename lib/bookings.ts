import { prisma } from "@/lib/prisma";

const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export type CreateBookingBody = {
  profileId: string;
  dates: string[];
  bookEntireChalet?: boolean;
};

export function parseBookingDateKey(dateKey: string): Date | null {
  const match = DATE_KEY_PATTERN.exec(dateKey);
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() + 1 !== month ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
}

export function getTodayDateKeyUtc(): string {
  const today = new Date();
  const year = today.getUTCFullYear();
  const month = String(today.getUTCMonth() + 1).padStart(2, "0");
  const day = String(today.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export type BookedDateEntry = {
  date: string;
  bookerId: string;
  bookerName: string;
  profileColor: string | null;
  bookedAt: string;
  bookEntireChalet: boolean;
};

export function formatBookingDateKey(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export async function getBookedDates(): Promise<BookedDateEntry[]> {
  const entries = await prisma.bookedDate.findMany({
    select: {
      date: true,
      booking: {
        select: {
          createdAt: true,
          bookEntireChalet: true,
          booker: {
            select: { id: true, name: true, profileColor: true },
          },
        },
      },
    },
    orderBy: { date: "asc" },
  });

  return entries.map(
    (entry: {
      date: Date;
      booking: {
        createdAt: Date;
        bookEntireChalet: boolean;
        booker: { id: string; name: string; profileColor: string | null };
      };
    }) => ({
      date: formatBookingDateKey(entry.date),
      bookerId: entry.booking.booker.id,
      bookerName: entry.booking.booker.name,
      profileColor: entry.booking.booker.profileColor,
      bookedAt: entry.booking.createdAt.toISOString(),
      bookEntireChalet: entry.booking.bookEntireChalet,
    }),
  );
}

export function parseCreateBookingBody(
  body: unknown,
):
  | {
      ok: true;
      profileId: string;
      dates: Date[];
      dateKeys: string[];
      bookEntireChalet: boolean;
    }
  | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Request body must be a JSON object." };
  }

  const { profileId, dates, bookEntireChalet } = body as CreateBookingBody;

  if (typeof profileId !== "string" || profileId.length === 0) {
    return { ok: false, error: "profileId is required." };
  }

  if (!Array.isArray(dates) || dates.length === 0) {
    return { ok: false, error: "At least one date is required." };
  }

  if (!dates.every((date) => typeof date === "string")) {
    return { ok: false, error: "Each date must be a string." };
  }

  const uniqueDateKeys = [...new Set(dates)];
  const parsedDates: Date[] = [];
  const todayKey = getTodayDateKeyUtc();

  for (const dateKey of uniqueDateKeys) {
    const parsed = parseBookingDateKey(dateKey);
    if (!parsed) {
      return { ok: false, error: `Invalid date format: ${dateKey}` };
    }

    if (dateKey < todayKey) {
      return { ok: false, error: `Cannot book past dates: ${dateKey}` };
    }

    parsedDates.push(parsed);
  }

  parsedDates.sort((a, b) => a.getTime() - b.getTime());

  return {
    ok: true,
    profileId,
    dates: parsedDates,
    dateKeys: parsedDates.map(formatBookingDateKey),
    bookEntireChalet: bookEntireChalet === true,
  };
}
