"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LogoutButton } from "@/components/shared/LogoutButton";
import { Menu, X } from "lucide-react";
import type { EnabledModule } from "@/types";

export function PortalNav() {
  const pathname = usePathname();
  const [modules, setModules] = useState<EnabledModule[]>([]);
  const [clientName, setClientName] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    fetch("/api/portal/me")
      .then((r) => r.json())
      .then((d) => {
        setModules(d.enabledModules ?? []);
        setClientName(d.name ?? "");
      });
  }, []);

  const links = [
    { href: "/dashboard", label: "Dashboard" },
    ...modules.map((m) => ({ href: m.href, label: m.label })),
  ];

  return (
    <nav className="bg-white border-b border-slate-200">
      <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-slate-900 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-[10px]">JF</span>
            </div>
            <span className="text-sm font-semibold text-slate-900 hidden sm:block">Client Portal</span>
          </div>
          <div className="hidden md:flex items-center gap-1">
            {links.map(({ href, label }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                    active ? "bg-slate-100 text-slate-900 font-medium" : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-500 hidden sm:block">{clientName}</span>
          <LogoutButton className="hidden md:flex" />
          <button className="md:hidden text-slate-500" onClick={() => setMobileOpen((v) => !v)}>
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-100 px-6 py-3 space-y-1 bg-white">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-slate-50"
            >
              {label}
            </Link>
          ))}
          <div className="pt-2 border-t border-slate-100 mt-2">
            <LogoutButton />
          </div>
        </div>
      )}
    </nav>
  );
}
