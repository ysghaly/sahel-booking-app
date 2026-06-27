import { cookies } from "next/headers";
import { PROFILE_COOKIE, isValidProfileId, type ProfileId } from "@/lib/profile";

export async function getProfileIdFromCookie(): Promise<ProfileId | null> {
  const cookieStore = await cookies();
  const rawProfile = cookieStore.get(PROFILE_COOKIE)?.value ?? null;
  return rawProfile && isValidProfileId(rawProfile) ? rawProfile : null;
}
