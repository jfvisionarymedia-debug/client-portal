"use client";
import { useState } from "react";
import type { ModuleDefinition } from "@/lib/modules";

export function ContentEditor({
  clientId,
  module: mod,
  initialContent,
}: {
  clientId: number;
  module: ModuleDefinition;
  initialContent: Record<string, string>;
}) {
  const [values, setValues] = useState<Record<string, string>>(initialContent);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function save() {
    setSaving(true);
    const body = mod.contentKeys.map((ck) => ({
      moduleSlug: mod.slug,
      contentKey: ck.key,
      contentVal: values[ck.key] ?? "",
    }));
    await fetch(`/api/admin/clients/${clientId}/content`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="space-y-3">
      {mod.contentKeys.map((ck) => (
        <div key={ck.key}>
          <label className="block text-xs font-medium text-slate-600 mb-1">{ck.label}</label>
          {ck.type === "textarea" ? (
            <textarea
              rows={3}
              value={values[ck.key] ?? ""}
              onChange={(e) => setValues((v) => ({ ...v, [ck.key]: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 resize-none"
              placeholder="Enter notes…"
            />
          ) : (
            <input
              type={ck.type}
              value={values[ck.key] ?? ""}
              onChange={(e) => setValues((v) => ({ ...v, [ck.key]: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
              placeholder={ck.type === "url" ? "https://…" : ""}
            />
          )}
        </div>
      ))}
      <button
        onClick={save}
        disabled={saving}
        className="bg-slate-800 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-slate-700 disabled:opacity-50"
      >
        {saving ? "Saving…" : saved ? "Saved!" : "Save content"}
      </button>
    </div>
  );
}
