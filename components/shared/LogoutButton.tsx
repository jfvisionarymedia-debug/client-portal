"use client";
import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

export function LogoutButton({ className }: { className?: string }) {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/login" })}
      className={`flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 transition-colors ${className ?? ""}`}
    >
      <LogOut className="w-4 h-4" />
      Sign out
    </button>
  );
}
