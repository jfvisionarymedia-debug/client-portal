import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { MODULE_REGISTRY } from "@/lib/modules";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as { role?: string }).role !== "admin") return null;
  return session;
}

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const clients = await prisma.user.findMany({
    where: { role: "client" },
    orderBy: { createdAt: "desc" },
    include: { modules: true },
  });

  return NextResponse.json(
    clients.map((c) => ({
      id: c.id,
      name: c.name,
      email: c.email,
      company: c.company,
      logoUrl: c.logoUrl,
      isActive: c.isActive,
      createdAt: c.createdAt,
      enabledModules: c.modules.filter((m) => m.isEnabled).map((m) => m.moduleSlug),
    }))
  );
}

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const { name, email, password, company, logoUrl } = body;

  if (!name || !email || !password) {
    return NextResponse.json({ error: "name, email, and password are required" }, { status: 400 });
  }

  const hashed = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: {
      name,
      email: email.toLowerCase(),
      password: hashed,
      role: "client",
      company: company || null,
      logoUrl: logoUrl || null,
      modules: {
        create: MODULE_REGISTRY.map((m, i) => ({
          moduleSlug: m.slug,
          isEnabled: false,
          sortOrder: i,
        })),
      },
    },
  });

  return NextResponse.json({ id: user.id }, { status: 201 });
}
