"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Plus } from "lucide-react";
import { formatCurrency, formatNumber } from "@/lib/utils";

type MetricRow = {
  id: number;
  periodLabel: string;
  platform: string;
  impressions: number | null;
  clicks: number | null;
  spend: number | null;
  leads: number | null;
  conversions: number | null;
  notes: string | null;
};

const emptyForm = { periodLabel: "", platform: "", impressions: "", clicks: "", spend: "", leads: "", conversions: "", notes: "" };

export function MetricsEditor({ clientId, initialMetrics }: { clientId: number; initialMetrics: MetricRow[] }) {
  const router = useRouter();
  const [metrics, setMetrics] = useState(initialMetrics);
  const [form, setForm] = useState(emptyForm);
  const [adding, setAdding] = useState(false);
  const [showForm, setShowForm] = useState(false);

  function updateForm(k: string, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function addMetric(e: React.FormEvent) {
    e.preventDefault();
    setAdding(true);
    const res = await fetch("/api/admin/metrics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clientId, ...form }),
    });
    const row = await res.json();
    setMetrics((m) => [row, ...m]);
    setForm(emptyForm);
    setAdding(false);
    setShowForm(false);
    router.refresh();
  }

  async function removeMetric(id: number) {
    await fetch(`/api/admin/metrics?id=${id}`, { method: "DELETE" });
    setMetrics((m) => m.filter((r) => r.id !== id));
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm text-slate-500">{metrics.length} metric row{metrics.length !== 1 ? "s" : ""}</p>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs bg-slate-900 text-white px-3 py-1.5 rounded-lg hover:bg-slate-800"
        >
          <Plus className="w-3.5 h-3.5" /> Add row
        </button>
      </div>

      {showForm && (
        <form onSubmit={addMetric} className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            {[
              { key: "periodLabel", label: "Period (e.g. April 2025)", required: true },
              { key: "platform", label: "Platform", required: true },
              { key: "impressions", label: "Impressions" },
              { key: "clicks", label: "Clicks" },
              { key: "spend", label: "Spend ($)" },
              { key: "leads", label: "Leads" },
              { key: "conversions", label: "Conversions" },
            ].map(({ key, label, required }) => (
              <div key={key}>
                <label className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
                <input
                  type={["spend", "impressions", "clicks", "leads", "conversions"].includes(key) ? "number" : "text"}
                  required={required}
                  value={(form as Record<string, string>)[key]}
                  onChange={(e) => updateForm(key, e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
            ))}
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Notes</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => updateForm("notes", e.target.value)}
              className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 resize-none"
            />
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={adding} className="bg-slate-900 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-slate-800 disabled:opacity-50">
              {adding ? "Adding…" : "Add"}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="text-xs text-slate-500 px-3 py-1.5 hover:bg-slate-100 rounded-lg">
              Cancel
            </button>
          </div>
        </form>
      )}

      {metrics.length === 0 ? (
        <p className="text-sm text-slate-400 py-4 text-center">No metric rows yet.</p>
      ) : (
        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                {["Period", "Platform", "Impressions", "Clicks", "Spend", "Leads", "Conversions", ""].map((h) => (
                  <th key={h} className="text-left px-3 py-2 text-slate-500 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {metrics.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="px-3 py-2 font-medium text-slate-900">{r.periodLabel}</td>
                  <td className="px-3 py-2 text-slate-600">{r.platform}</td>
                  <td className="px-3 py-2 text-slate-600">{formatNumber(r.impressions)}</td>
                  <td className="px-3 py-2 text-slate-600">{formatNumber(r.clicks)}</td>
                  <td className="px-3 py-2 text-slate-600">{formatCurrency(r.spend)}</td>
                  <td className="px-3 py-2 text-slate-600">{formatNumber(r.leads)}</td>
                  <td className="px-3 py-2 text-slate-600">{formatNumber(r.conversions)}</td>
                  <td className="px-3 py-2">
                    <button onClick={() => removeMetric(r.id)} className="text-slate-400 hover:text-red-600 p-1 rounded transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
