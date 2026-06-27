import { prisma } from "@/lib/prisma";
import { isValidProfileColor } from "@/lib/profile-color";

export type BookerSummary = {
  id: string;
  name: string;
  profileColor: string | null;
};

export async function getBookers(): Promise<BookerSummary[]> {
  return prisma.booker.findMany({
    select: { id: true, name: true, profileColor: true },
    orderBy: { id: "asc" },
  });
}

export function parseUpdateProfileColorBody(
  body: unknown,
): { ok: true; profileColor: string | null } | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Request body must be a JSON object." };
  }

  const { profileColor } = body as { profileColor?: unknown };

  if (profileColor === null) {
    return { ok: true, profileColor: null };
  }

  if (typeof profileColor !== "string") {
    return { ok: false, error: "profileColor must be a hex string or null." };
  }

  if (!isValidProfileColor(profileColor)) {
    return { ok: false, error: "profileColor must be a valid hex color." };
  }

  return { ok: true, profileColor };
}
