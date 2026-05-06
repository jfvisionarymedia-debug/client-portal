export const dynamic = "force-dynamic";
import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ClientEditForm } from "@/components/admin/ClientEditForm";
import { ModuleTogglePanel } from "@/components/admin/ModuleTogglePanel";
import { MetricsEditor } from "@/components/admin/MetricsEditor";
import { MODULE_REGISTRY } from "@/lib/modules";

export default async function ClientEditPage({ params }: { params: { id: string } }) {
  const id = parseInt(params.id);
  const client = await prisma.user.findUnique({
    where: { id },
    include: {
      modules: { orderBy: { sortOrder: "asc" } },
      content: true,
      metrics: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!client || client.role !== "client") notFound();

  const modulesWithState = MODULE_REGISTRY.map((def) => {
    const row = client.modules.find((m) => m.moduleSlug === def.slug);
    const content: Record<string, string> = {};
    client.content
      .filter((c) => c.moduleSlug === def.slug)
      .forEach((c) => { if (c.contentVal) content[c.contentKey] = c.contentVal; });
    return { ...def, isEnabled: row?.isEnabled ?? false, content };
  });

  return (
    <div>
      <Link href="/admin/clients" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to clients
      </Link>
      <h1 className="text-2xl font-semibold text-slate-900 mb-1">{client.name}</h1>
      <p className="text-slate-500 text-sm mb-8">{client.email}</p>

      <div className="space-y-6">
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-semibold text-slate-900 mb-4">Client Details</h2>
          <ClientEditForm
            clientId={id}
            initialName={client.name}
            initialEmail={client.email}
            initialCompany={client.company ?? ""}
            initialLogoUrl={client.logoUrl ?? ""}
            initialIsActive={client.isActive}
          />
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-semibold text-slate-900 mb-1">Modules</h2>
          <p className="text-sm text-slate-500 mb-4">Toggle which sections this client can see. Add links and content below each enabled module.</p>
          <ModuleTogglePanel clientId={id} modules={modulesWithState} />
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-semibold text-slate-900 mb-1">Performance Metrics</h2>
          <p className="text-sm text-slate-500 mb-4">Add metric rows for this client. These appear in their Metrics module.</p>
          <MetricsEditor clientId={id} initialMetrics={client.metrics} />
        </section>
      </div>
    </div>
  );
}
