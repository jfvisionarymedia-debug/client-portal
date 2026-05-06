import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const existing = await prisma.user.findUnique({ where: { email: "jfvisionarymedia@gmail.com" } });
  if (existing) {
    console.log("Admin account already exists.");
    return;
  }

  const password = await bcrypt.hash("admin123", 12);
  await prisma.user.create({
    data: {
      name: "Jack",
      email: "jfvisionarymedia@gmail.com",
      password,
      role: "admin",
    },
  });
  console.log("✓ Admin account created: jfvisionarymedia@gmail.com / admin123");
  console.log("  Change your password after first login!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
