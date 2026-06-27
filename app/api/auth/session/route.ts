import { NextResponse } from "next/server";
import {
  isValidProfileId,
  verifyProfilePassword,
  type ProfileId,
} from "@/lib/profile";
import { PROFILE_COOKIE, SESSION_COOKIE_OPTIONS } from "@/lib/session-cookie";

type SignInBody = {
  profileId?: unknown;
  password?: unknown;
};

export async function POST(request: Request) {
  let body: SignInBody;

  try {
    body = (await request.json()) as SignInBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { profileId, password } = body;

  if (typeof profileId !== "string" || !isValidProfileId(profileId)) {
    return NextResponse.json(
      { error: "Choose a profile to continue." },
      { status: 400 },
    );
  }

  if (typeof password !== "string" || password.length === 0) {
    return NextResponse.json(
      { error: "Enter your password." },
      { status: 400 },
    );
  }

  if (!verifyProfilePassword(profileId, password)) {
    return NextResponse.json({ error: "Incorrect password." }, { status: 401 });
  }

  const response = NextResponse.json({ profileId: profileId as ProfileId });
  response.cookies.set(PROFILE_COOKIE, profileId, SESSION_COOKIE_OPTIONS);
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(PROFILE_COOKIE, "", {
    ...SESSION_COOKIE_OPTIONS,
    maxAge: 0,
  });
  return response;
}
