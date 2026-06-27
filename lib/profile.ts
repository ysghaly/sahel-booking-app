export const PROFILE_COOKIE = "sahel-profile";

export const PROFILES = [
  { id: "profile-1", label: "Sherif & Amany", password: "pass1" },
  { id: "profile-2", label: "Farid & Gina", password: "pass2" },
  { id: "profile-3", label: "Fady & Mira", password: "pass3" },
  { id: "profile-4", label: "Sara & Chahir", password: "pass4" },
  { id: "profile-5", label: "Dina & Rafik", password: "pass5" },
] as const;

export type ProfileId = (typeof PROFILES)[number]["id"];

export function isValidProfileId(value: string): value is ProfileId {
  return PROFILES.some((profile) => profile.id === value);
}

export function verifyProfilePassword(
  profileId: ProfileId,
  password: string,
): boolean {
  const profile = PROFILES.find((entry) => entry.id === profileId);
  return profile?.password === password;
}

export function setProfileCookie(profileId: ProfileId) {
  document.cookie = `${PROFILE_COOKIE}=${encodeURIComponent(profileId)}; path=/; max-age=31536000; SameSite=Lax`;
}

export function clearProfileCookie() {
  document.cookie = `${PROFILE_COOKIE}=; path=/; max-age=0; SameSite=Lax`;
}

export function getProfileLabel(profileId: ProfileId): string {
  return PROFILES.find((profile) => profile.id === profileId)?.label ?? profileId;
}
