const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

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
      password: password,
      role: "admin",
    },
  });
  console.log("Admin created! Email: jfvisionarymedia@gmail.com | Password: admin123");
  console.log("Change your password after first login!");
}

main().catch(console.error).finally(function() { return prisma.$disconnect(); });
