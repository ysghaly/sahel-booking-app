import { cookies } from "next/headers";
import { BookingPage } from "@/components/booking-page";
import { getBookers } from "@/lib/bookers";
import { getBookedDates } from "@/lib/bookings";
import { PROFILE_COOKIE, isValidProfileId } from "@/lib/profile";

export default async function Home() {
  const cookieStore = await cookies();
  const rawProfile = cookieStore.get(PROFILE_COOKIE)?.value ?? null;
  const initialProfile =
    rawProfile && isValidProfileId(rawProfile) ? rawProfile : null;
  const [bookedDates, bookers] = await Promise.all([
    getBookedDates(),
    getBookers(),
  ]);

  return (
    <BookingPage
      initialProfile={initialProfile}
      initialBookedDates={bookedDates}
      initialBookers={bookers}
    />
  );
}
