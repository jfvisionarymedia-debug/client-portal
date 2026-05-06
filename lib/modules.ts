export type ContentKeyDef = {
  key: string;
  label: string;
  type: "url" | "textarea" | "text";
};

export type ModuleDefinition = {
  slug: string;
  label: string;
  icon: string;
  description: string;
  href: string;
  contentKeys: ContentKeyDef[];
};

export const MODULE_REGISTRY: ModuleDefinition[] = [
  {
    slug: "calendar",
    label: "Content Calendar",
    icon: "CalendarDays",
    description: "View your content calendar and scheduled posts.",
    href: "/calendar",
    contentKeys: [
      { key: "drive_folder_url", label: "Google Drive Folder Link", type: "url" },
      { key: "notes", label: "Notes for client", type: "textarea" },
    ],
  },
  {
    slug: "documents",
    label: "Documents & Files",
    icon: "FolderOpen",
    description: "Access your shared documents and files.",
    href: "/documents",
    contentKeys: [
      { key: "drive_folder_url", label: "Google Drive Folder URL", type: "url" },
      { key: "notes", label: "Notes", type: "textarea" },
    ],
  },
  {
    slug: "leads",
    label: "Leads",
    icon: "Users",
    description: "Track and review your leads.",
    href: "/leads",
    contentKeys: [
      { key: "hubspot_url", label: "HubSpot Report URL", type: "url" },
      { key: "summary_text", label: "Lead Summary", type: "textarea" },
    ],
  },
  {
    slug: "metrics",
    label: "Performance Metrics",
    icon: "BarChart3",
    description: "Review your ad performance and campaign results.",
    href: "/metrics",
    contentKeys: [
      { key: "external_dashboard_url", label: "External Dashboard URL (optional)", type: "url" },
      { key: "notes", label: "Notes", type: "textarea" },
    ],
  },
  {
    slug: "social",
    label: "Social Media",
    icon: "Share2",
    description: "View your social media posting schedule and content.",
    href: "/social",
    contentKeys: [
      { key: "drive_folder_url", label: "Content Folder URL", type: "url" },
      { key: "posting_schedule", label: "Posting Schedule", type: "textarea" },
      { key: "notes", label: "Notes", type: "textarea" },
    ],
  },
];

export function getModule(slug: string): ModuleDefinition | undefined {
  return MODULE_REGISTRY.find((m) => m.slug === slug);
}
