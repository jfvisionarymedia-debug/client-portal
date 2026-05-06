export type Role = "admin" | "client";

export type ClientUser = {
  id: number;
  name: string;
  email: string;
  role: Role;
  company: string | null;
  logoUrl: string | null;
  isActive: boolean;
  createdAt: Date;
};

export type EnabledModule = {
  slug: string;
  label: string;
  icon: string;
  description: string;
  href: string;
  sortOrder: number;
  content: Record<string, string>;
};

export type MetricRow = {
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

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      role: string;
    };
  }
}
