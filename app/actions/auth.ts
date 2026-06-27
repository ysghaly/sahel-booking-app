"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  isValidProfileId,
  verifyProfilePassword,
} from "@/lib/profile";
import { PROFILE_COOKIE, SESSION_COOKIE_OPTIONS } from "@/lib/session-cookie";

export type SignInState = {
  error: string | null;
};

export async function signInAction(
  _prevState: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const profileId = formData.get("profileId");
  const password = formData.get("password");

  if (typeof profileId !== "string" || !isValidProfileId(profileId)) {
    return { error: "Choose a profile to continue." };
  }

  if (typeof password !== "string" || password.length === 0) {
    return { error: "Enter your password." };
  }

  if (!verifyProfilePassword(profileId, password)) {
    return { error: "Incorrect password." };
  }

  const cookieStore = await cookies();
  cookieStore.set(PROFILE_COOKIE, profileId, SESSION_COOKIE_OPTIONS);

  redirect("/");
}

export async function signOutAction(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(PROFILE_COOKIE);
  redirect("/");
}
