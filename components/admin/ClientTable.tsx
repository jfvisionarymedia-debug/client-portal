"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";

type Client = {
  id: number;
  name: string;
  email: string;
  company: string | null;
  isActive: boolean;
  enabledCount: number;
  createdAt: Date;
};

export function ClientTable({ clients }: { clients: Client[] }) {
  const router = useRouter();

  async function deleteClient(id: number, name: string) {
    if (!confirm(`Delete ${name}? This cannot be undone.`)) return;
    await fetch(`/api/admin/clients/${id}`, { method: "DELETE" });
    router.refresh();
  }

  if (clients.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl px-5 py-12 text-center">
        <p className="text-slate-400 text-sm">No clients yet.</p>
        <Link href="/admin/clients/new" className="text-sm text-slate-700 underline mt-2 inline-block">
          Create your first client
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-100 bg-slate-50">
            <th className="text-left px-5 py-3 text-slate-500 font-medium">Client</th>
            <th className="text-left px-5 py-3 text-slate-500 font-medium">Email</th>
            <th className="text-left px-5 py-3 text-slate-500 font-medium">Modules</th>
            <th className="text-left px-5 py-3 text-slate-500 font-medium">Status</th>
            <th className="px-5 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {clients.map((c) => (
            <tr key={c.id} className="hover:bg-slate-50 transition-colors">
              <td className="px-5 py-3">
                <p className="font-medium text-slate-900">{c.name}</p>
                {c.company && <p className="text-xs text-slate-400">{c.company}</p>}
              </td>
              <td className="px-5 py-3 text-slate-600">{c.email}</td>
              <td className="px-5 py-3 text-slate-600">{c.enabledCount} enabled</td>
              <td className="px-5 py-3">
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                  c.isActive ? "bg-green-50 text-green-700" : "bg-slate-100 text-slate-500"
                }`}>
                  {c.isActive ? "Active" : "Inactive"}
                </span>
              </td>
              <td className="px-5 py-3">
                <div className="flex items-center gap-2 justify-end">
                  <Link
                    href={`/admin/clients/${c.id}`}
                    className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={() => deleteClient(c.id, c.name)}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
