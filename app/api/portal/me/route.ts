import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { MODULE_REGISTRY } from "@/lib/modules";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as { role?: string }).role !== "client") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const clientId = parseInt((session.user as { id?: string }).id ?? "0");
  const user = await prisma.user.findUnique({
    where: { id: clientId },
    include: {
      modules: { orderBy: { sortOrder: "asc" } },
      content: true,
      metrics: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const enabledModules = user.modules
    .filter((m) => m.isEnabled)
    .map((m) => {
      const def = MODULE_REGISTRY.find((r) => r.slug === m.moduleSlug);
      if (!def) return null;
      const content: Record<string, string> = {};
      user.content
        .filter((c) => c.moduleSlug === m.moduleSlug)
        .forEach((c) => { if (c.contentVal) content[c.contentKey] = c.contentVal; });
      return {
        slug: m.moduleSlug,
        label: def.label,
        icon: def.icon,
        description: def.description,
        href: def.href,
        sortOrder: m.sortOrder,
        content,
      };
    })
    .filter(Boolean);

  return NextResponse.json({
    id: user.id,
    name: user.name,
    email: user.email,
    company: user.company,
    logoUrl: user.logoUrl,
    enabledModules,
    metrics: user.metrics,
  });
}
