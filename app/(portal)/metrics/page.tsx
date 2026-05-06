export const dynamic = "force-dynamic";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { ExternalLink, BarChart3 } from "lucide-react";
import { formatCurrency, formatNumber } from "@/lib/utils";

export default async function MetricsPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");
  const clientId = parseInt((session.user as { id?: string }).id ?? "0");

  const mod = await prisma.clientModule.findUnique({
    where: { clientId_moduleSlug: { clientId, moduleSlug: "metrics" } },
  });
  if (!mod?.isEnabled) redirect("/dashboard");

  const [content, metrics] = await Promise.all([
    prisma.moduleContent.findMany({ where: { clientId, moduleSlug: "metrics" } }),
    prisma.metric.findMany({ where: { clientId }, orderBy: { createdAt: "desc" } }),
  ]);

  const getVal = (key: string) => content.find((c) => c.contentKey === key)?.contentVal ?? null;
  const externalUrl = getVal("external_dashboard_url");
  const notes = getVal("notes");

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-slate-100 rounded-xl flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-slate-600" />
          </div>
          <h1 className="text-2xl font-semibold text-slate-900">Performance Metrics</h1>
        </div>
        {externalUrl && (
          <a
            href={externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 border border-slate-300 text-slate-700 px-3 py-2 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            Full Dashboard
          </a>
        )}
      </div>

      {metrics.length > 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden mb-4">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  {["Period", "Platform", "Impressions", "Clicks", "Spend", "Leads", "Conversions"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-slate-500 font-medium text-xs">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {metrics.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{r.periodLabel}</td>
                    <td className="px-4 py-3 text-slate-600">{r.platform}</td>
                    <td className="px-4 py-3 text-slate-600">{formatNumber(r.impressions)}</td>
                    <td className="px-4 py-3 text-slate-600">{formatNumber(r.clicks)}</td>
                    <td className="px-4 py-3 text-slate-600">{formatCurrency(r.spend)}</td>
                    <td className="px-4 py-3 text-slate-600">{formatNumber(r.leads)}</td>
                    <td className="px-4 py-3 text-slate-600">{formatNumber(r.conversions)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-8 text-center mb-4">
          <p className="text-slate-400 text-sm">No metrics data yet. Check back soon!</p>
        </div>
      )}

      {notes && (
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-slate-700 mb-2">Notes from your team</h2>
          <p className="text-sm text-slate-600 whitespace-pre-wrap">{notes}</p>
        </div>
      )}
    </div>
  );
}
