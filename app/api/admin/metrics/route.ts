import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as { role?: string }).role !== "admin") return null;
  return session;
}

export async function GET(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const clientId = parseInt(req.nextUrl.searchParams.get("clientId") ?? "0");
  const rows = await prisma.metric.findMany({
    where: { clientId },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json();
  const { clientId, periodLabel, platform, impressions, clicks, spend, leads, conversions, notes } = body;
  const row = await prisma.metric.create({
    data: {
      clientId: parseInt(clientId),
      periodLabel,
      platform,
      impressions: impressions ? parseInt(impressions) : null,
      clicks: clicks ? parseInt(clicks) : null,
      spend: spend ? parseFloat(spend) : null,
      leads: leads ? parseInt(leads) : null,
      conversions: conversions ? parseInt(conversions) : null,
      notes: notes || null,
    },
  });
  return NextResponse.json(row, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const id = parseInt(req.nextUrl.searchParams.get("id") ?? "0");
  await prisma.metric.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
