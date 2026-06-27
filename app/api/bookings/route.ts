import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import {
  formatBookingDateKey,
  getBookedDates,
  parseCreateBookingBody,
} from "@/lib/bookings";
import { prisma } from "@/lib/prisma";
import { isValidProfileId } from "@/lib/profile";

export async function GET() {
  const dates = await getBookedDates();
  return NextResponse.json({ dates });
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = parseCreateBookingBody(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  if (!isValidProfileId(parsed.profileId)) {
    return NextResponse.json({ error: "Unknown profile." }, { status: 400 });
  }

  const booker = await prisma.booker.findUnique({
    where: { id: parsed.profileId },
    select: { id: true, name: true, profileColor: true },
  });

  if (!booker) {
    return NextResponse.json({ error: "Booker not found." }, { status: 404 });
  }

  const conflictingDates = await prisma.bookedDate.findMany({
    where: { date: { in: parsed.dates } },
    select: { date: true },
    orderBy: { date: "asc" },
  });

  if (conflictingDates.length > 0) {
    return NextResponse.json(
      {
        error: "One or more dates are already booked.",
        conflictingDates: conflictingDates.map((entry) =>
          formatBookingDateKey(entry.date),
        ),
      },
      { status: 409 },
    );
  }

  try {
    const booking = await prisma.booking.create({
      data: {
        bookerId: parsed.profileId,
        bookEntireChalet: parsed.bookEntireChalet,
        dates: {
          create: parsed.dates.map((date) => ({ date })),
        },
      },
      include: {
        dates: {
          orderBy: { date: "asc" },
          select: { date: true },
        },
      },
    });

    return NextResponse.json(
      {
        booking: {
          id: booking.id,
          bookerId: booking.bookerId,
          bookerName: booker.name,
          profileColor: booker.profileColor,
          bookEntireChalet: booking.bookEntireChalet,
          createdAt: booking.createdAt.toISOString(),
          dates: booking.dates.map((entry) => formatBookingDateKey(entry.date)),
        },
      },
      { status: 201 },
    );
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "One or more dates are already booked." },
        { status: 409 },
      );
    }

    console.error("Failed to create booking:", error);
    return NextResponse.json(
      { error: "Failed to create booking." },
      { status: 500 },
    );
  }
}
