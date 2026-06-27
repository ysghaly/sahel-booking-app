import { PrismaClient } from "@prisma/client";
import { PROFILES } from "../lib/profile";

const prisma = new PrismaClient();

async function main() {
  for (const profile of PROFILES) {
    await prisma.booker.upsert({
      where: { id: profile.id },
      update: {
        name: profile.label.trim(),
        password: profile.password,
      },
      create: {
        id: profile.id,
        name: profile.label.trim(),
        password: profile.password,
      },
    });
  }
}

main()
  .then(() => {
    console.log("Seeded bookers.");
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
