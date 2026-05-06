export const dynamic = "force-dynamic";
import { prisma } from "@/lib/db";
import Link from "next/link";
import { Users, ArrowRight } from "lucide-react";

export default async function AdminDashboard() {
  const totalClients = await prisma.user.count({ where: { role: "client" } });
  const activeClients = await prisma.user.count({ where: { role: "client", isActive: true } });
  const recent = await prisma.user.findMany({
    where: { role: "client" },
    orderBy: { createdAt: "desc" },
    take: 5,
    include: { modules: { where: { isEnabled: true } } },
  });

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Welcome back, Jack.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-sm text-slate-500">Total Clients</p>
          <p className="text-3xl font-semibold text-slate-900 mt-1">{totalClients}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-sm text-slate-500">Active Clients</p>
          <p className="text-3xl font-semibold text-slate-900 mt-1">{activeClients}</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h2 className="font-medium text-slate-900">Recent Clients</h2>
          <Link href="/admin/clients" className="text-sm text-slate-500 hover:text-slate-900 flex items-center gap-1">
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        {recent.length === 0 ? (
          <div className="px-5 py-10 text-center text-slate-400 text-sm">
            No clients yet.{" "}
            <Link href="/admin/clients/new" className="text-slate-700 underline">Create your first client</Link>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {recent.map((c) => (
              <li key={c.id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <p className="text-sm font-medium text-slate-900">{c.name}</p>
                  <p className="text-xs text-slate-400">{c.company ?? c.email}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-400">{c.modules.length} modules</span>
                  <Link href={`/admin/clients/${c.id}`} className="text-xs text-slate-600 hover:text-slate-900 underline">Edit</Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-6">
        <Link
          href="/admin/clients/new"
          className="inline-flex items-center gap-2 bg-slate-900 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors"
        >
          <Users className="w-4 h-4" />
          Add new client
        </Link>
      </div>
    </div>
  );
}
