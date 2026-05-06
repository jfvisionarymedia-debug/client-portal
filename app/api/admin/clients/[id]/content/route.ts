import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as { role?: string }).role !== "admin") return null;
  return session;
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const clientId = parseInt(params.id);
  const rows = await prisma.moduleContent.findMany({ where: { clientId } });
  return NextResponse.json(rows);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const clientId = parseInt(params.id);
  const body = await req.json() as { moduleSlug: string; contentKey: string; contentVal: string }[];

  for (const item of body) {
    await prisma.moduleContent.upsert({
      where: {
        clientId_moduleSlug_contentKey: {
          clientId,
          moduleSlug: item.moduleSlug,
          contentKey: item.contentKey,
        },
      },
      update: { contentVal: item.contentVal || null },
      create: {
        clientId,
        moduleSlug: item.moduleSlug,
        contentKey: item.contentKey,
        contentVal: item.contentVal || null,
      },
    });
  }

  return NextResponse.json({ ok: true });
}
