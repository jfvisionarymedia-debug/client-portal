"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function ClientEditForm({
  clientId,
  initialName,
  initialEmail,
  initialCompany,
  initialLogoUrl,
  initialIsActive,
}: {
  clientId: number;
  initialName: string;
  initialEmail: string;
  initialCompany: string;
  initialLogoUrl: string;
  initialIsActive: boolean;
}) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [company, setCompany] = useState(initialCompany);
  const [logoUrl, setLogoUrl] = useState(initialLogoUrl);
  const [isActive, setIsActive] = useState(initialIsActive);
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function save() {
    setSaving(true);
    await fetch(`/api/admin/clients/${clientId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, company, logoUrl, isActive, newPassword: newPassword || undefined }),
    });
    setSaving(false);
    setSaved(true);
    setNewPassword("");
    setTimeout(() => setSaved(false), 2000);
    router.refresh();
  }

  return (
    <div className="space-y-4 max-w-lg">
      {[
        { label: "Name", value: name, set: setName, type: "text" },
        { label: "Email", value: email, set: setEmail, type: "email" },
        { label: "Company", value: company, set: setCompany, type: "text" },
        { label: "Logo URL", value: logoUrl, set: setLogoUrl, type: "url" },
        { label: "New Password (leave blank to keep)", value: newPassword, set: setNewPassword, type: "password" },
      ].map(({ label, value, set, type }) => (
        <div key={label}>
          <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
          <input
            type={type}
            value={value}
            onChange={(e) => set(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>
      ))}
      <div className="flex items-center gap-3">
        <label className="text-sm font-medium text-slate-700">Active</label>
        <button
          type="button"
          onClick={() => setIsActive((v) => !v)}
          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${isActive ? "bg-slate-900" : "bg-slate-300"}`}
        >
          <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${isActive ? "translate-x-4" : "translate-x-1"}`} />
        </button>
      </div>
      <button
        onClick={save}
        disabled={saving}
        className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
      >
        {saving ? "Saving…" : saved ? "Saved!" : "Save changes"}
      </button>
    </div>
  );
}
