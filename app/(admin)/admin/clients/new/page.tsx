"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NewClientPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "", company: "", logoUrl: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function update(k: string, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const res = await fetch("/api/admin/clients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "Something went wrong.");
      return;
    }
    const { id } = await res.json();
    router.push(`/admin/clients/${id}`);
  }

  return (
    <div>
      <Link href="/admin/clients" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to clients
      </Link>
      <h1 className="text-2xl font-semibold text-slate-900 mb-6">New Client</h1>
      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 max-w-lg space-y-4">
        {[
          { key: "name", label: "Full Name", type: "text", required: true, placeholder: "Jane Smith" },
          { key: "email", label: "Email (login)", type: "email", required: true, placeholder: "jane@company.com" },
          { key: "password", label: "Password", type: "password", required: true, placeholder: "••••••••" },
          { key: "company", label: "Company / Brand", type: "text", required: false, placeholder: "Acme Inc." },
          { key: "logoUrl", label: "Logo URL (optional)", type: "url", required: false, placeholder: "https://…" },
        ].map(({ key, label, type, required, placeholder }) => (
          <div key={key}>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              {label} {required && <span className="text-red-500">*</span>}
            </label>
            <input
              type={type}
              required={required}
              placeholder={placeholder}
              value={(form as Record<string, string>)[key]}
              onChange={(e) => update(key, e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>
        ))}
        {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
          >
            {saving ? "Creating…" : "Create client"}
          </button>
          <Link href="/admin/clients" className="px-4 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-100">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
