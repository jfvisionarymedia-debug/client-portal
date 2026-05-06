export const dynamic = "force-dynamic";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { MODULE_REGISTRY } from "@/lib/modules";
import { redirect } from "next/navigation";
import Link from "next/link";
import { CalendarDays, FolderOpen, Users, BarChart3, Share2 } from "lucide-react";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  CalendarDays, FolderOpen, Users, BarChart3, Share2,
};

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const clientId = parseInt((session.user as { id?: string }).id ?? "0");
  const user = await prisma.user.findUnique({
    where: { id: clientId },
    include: { modules: { where: { isEnabled: true }, orderBy: { sortOrder: "asc" } } },
  });

  if (!user) redirect("/login");

  const enabledModules = user.modules.map((m) => {
    const def = MODULE_REGISTRY.find((r) => r.slug === m.moduleSlug)!;
    return def;
  }).filter(Boolean);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-slate-900">
          Welcome back, {user.name.split(" ")[0]}
        </h1>
        {user.company && <p className="text-slate-500 text-sm mt-1">{user.company}</p>}
      </div>

      {enabledModules.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-slate-400">Your portal is being set up. Check back soon!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {enabledModules.map((mod) => {
            const Icon = ICONS[mod.icon] ?? CalendarDays;
            return (
              <Link
                key={mod.slug}
                href={mod.href}
                className="group bg-white border border-slate-200 rounded-xl p-6 hover:border-slate-300 hover:shadow-sm transition-all"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-slate-100 group-hover:bg-slate-900 rounded-xl flex items-center justify-center transition-colors">
                    <Icon className="w-5 h-5 text-slate-600 group-hover:text-white transition-colors" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-900">{mod.label}</p>
                    <p className="text-sm text-slate-500 mt-0.5 leading-snug">{mod.description}</p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
