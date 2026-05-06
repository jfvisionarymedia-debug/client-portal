import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as { role?: string }).role !== "admin") return null;
  return session;
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const clientId = parseInt(params.id);
  const body = await req.json();
  const { slug, enabled } = body as { slug: string; enabled: boolean };

  await prisma.clientModule.upsert({
    where: { clientId_moduleSlug: { clientId, moduleSlug: slug } },
    update: { isEnabled: enabled },
    create: { clientId, moduleSlug: slug, isEnabled: enabled },
  });

  return NextResponse.json({ ok: true });
}
