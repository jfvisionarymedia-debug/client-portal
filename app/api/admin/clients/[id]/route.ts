import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as { role?: string }).role !== "admin") return null;
  return session;
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const id = parseInt(params.id);
  const client = await prisma.user.findUnique({
    where: { id },
    include: { modules: { orderBy: { sortOrder: "asc" } }, content: true },
  });
  if (!client || client.role !== "client") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const { password: _, ...safe } = client;
  return NextResponse.json(safe);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const id = parseInt(params.id);
  const body = await req.json();
  const { name, email, company, logoUrl, isActive, newPassword } = body;

  const data: Record<string, unknown> = {};
  if (name !== undefined) data.name = name;
  if (email !== undefined) data.email = email.toLowerCase();
  if (company !== undefined) data.company = company || null;
  if (logoUrl !== undefined) data.logoUrl = logoUrl || null;
  if (isActive !== undefined) data.isActive = isActive;
  if (newPassword) data.password = await bcrypt.hash(newPassword, 12);

  const updated = await prisma.user.update({ where: { id }, data });
  const { password: _, ...safe } = updated;
  return NextResponse.json(safe);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const id = parseInt(params.id);
  await prisma.user.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
