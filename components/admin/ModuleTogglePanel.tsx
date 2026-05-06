"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ContentEditor } from "./ContentEditor";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { ModuleDefinition } from "@/lib/modules";

type ModuleWithState = ModuleDefinition & {
  isEnabled: boolean;
  content: Record<string, string>;
};

export function ModuleTogglePanel({ clientId, modules }: { clientId: number; modules: ModuleWithState[] }) {
  const router = useRouter();
  const [states, setStates] = useState<Record<string, boolean>>(
    Object.fromEntries(modules.map((m) => [m.slug, m.isEnabled]))
  );
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [toggling, setToggling] = useState<string | null>(null);

  async function toggle(slug: string) {
    const newVal = !states[slug];
    setToggling(slug);
    setStates((s) => ({ ...s, [slug]: newVal }));
    await fetch(`/api/admin/clients/${clientId}/modules`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, enabled: newVal }),
    });
    setToggling(null);
    router.refresh();
  }

  return (
    <div className="space-y-3">
      {modules.map((mod) => {
        const on = states[mod.slug];
        const open = expanded[mod.slug];
        return (
          <div key={mod.slug} className={`border rounded-xl transition-colors ${on ? "border-slate-300" : "border-slate-200"}`}>
            <div className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => toggle(mod.slug)}
                  disabled={toggling === mod.slug}
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${on ? "bg-slate-900" : "bg-slate-300"}`}
                >
                  <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${on ? "translate-x-4" : "translate-x-1"}`} />
                </button>
                <div>
                  <p className="text-sm font-medium text-slate-900">{mod.label}</p>
                  <p className="text-xs text-slate-400">{mod.description}</p>
                </div>
              </div>
              {on && (
                <button
                  onClick={() => setExpanded((e) => ({ ...e, [mod.slug]: !e[mod.slug] }))}
                  className="text-slate-400 hover:text-slate-700 p-1"
                >
                  {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              )}
            </div>
            {on && open && (
              <div className="border-t border-slate-100 px-4 py-4">
                <ContentEditor
                  clientId={clientId}
                  module={mod}
                  initialContent={mod.content}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
