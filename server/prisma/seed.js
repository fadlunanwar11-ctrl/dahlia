import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const templates = [
  { slug: "the-classic", name: "The Classic", category: "Classic Elegance", price: 39000, style: "classic", description: "A timeless and elegant wedding invitation." },
  { slug: "rose-garden", name: "Rose Garden", category: "Floral Romance", price: 39000, style: "floral", description: "A romantic invitation with a soft floral touch." },
  { slug: "modern-grace", name: "Modern Grace", category: "Modern Minimalist", price: 39000, style: "modern", description: "A clean and modern design for your special day." },
];

async function main() {
  for (const template of templates) {
    await prisma.template.upsert({
      where: { slug: template.slug },
      update: template,
      create: { ...template, status: "PUBLISHED", design: {}, assets: {} },
    });
  }

  if (process.env.ADMIN_NAME && process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
    await prisma.user.upsert({
      where: { email: process.env.ADMIN_EMAIL.toLowerCase() },
      update: { name: process.env.ADMIN_NAME, passwordHash, role: "ADMIN" },
      create: {
        name: process.env.ADMIN_NAME,
        email: process.env.ADMIN_EMAIL.toLowerCase(),
        passwordHash,
        role: "ADMIN",
      },
    });
    console.log("Akun admin berhasil disiapkan.");
  } else {
    console.log("ADMIN_* tidak diatur; akun admin dilewati.");
  }
}

main()
  .then(() => console.log("Seed Dahlia selesai."))
  .catch((error) => { console.error(error); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());