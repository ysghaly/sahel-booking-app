import { NextResponse } from "next/server";
import { parseUpdateProfileColorBody } from "@/lib/bookers";
import { prisma } from "@/lib/prisma";
import { isValidProfileId } from "@/lib/profile";
import { getProfileIdFromCookie } from "@/lib/server-profile";

type RouteContext = {
  params: Promise<{ profileId: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { profileId } = await context.params;

  if (!isValidProfileId(profileId)) {
    return NextResponse.json({ error: "Unknown profile." }, { status: 400 });
  }

  const sessionProfileId = await getProfileIdFromCookie();
  if (sessionProfileId !== profileId) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
  }

  const booker = await prisma.booker.findUnique({
    where: { id: profileId },
    select: { id: true, name: true, profileColor: true },
  });

  if (!booker) {
    return NextResponse.json({ error: "Booker not found." }, { status: 404 });
  }

  return NextResponse.json({ booker });
}

export async function PATCH(request: Request, context: RouteContext) {
  const { profileId } = await context.params;

  if (!isValidProfileId(profileId)) {
    return NextResponse.json({ error: "Unknown profile." }, { status: 400 });
  }

  const sessionProfileId = await getProfileIdFromCookie();
  if (sessionProfileId !== profileId) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = parseUpdateProfileColorBody(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const booker = await prisma.booker.update({
      where: { id: profileId },
      data: { profileColor: parsed.profileColor },
      select: { id: true, name: true, profileColor: true },
    });

    return NextResponse.json({ booker });
  } catch {
    return NextResponse.json({ error: "Booker not found." }, { status: 404 });
  }
}
