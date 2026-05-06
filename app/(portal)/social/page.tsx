export const dynamic = "force-dynamic";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { ExternalLink, Share2 } from "lucide-react";

export default async function SocialPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");
  const clientId = parseInt((session.user as { id?: string }).id ?? "0");

  const mod = await prisma.clientModule.findUnique({
    where: { clientId_moduleSlug: { clientId, moduleSlug: "social" } },
  });
  if (!mod?.isEnabled) redirect("/dashboard");

  const content = await prisma.moduleContent.findMany({ where: { clientId, moduleSlug: "social" } });
  const getVal = (key: string) => content.find((c) => c.contentKey === key)?.contentVal ?? null;
  const folderUrl = getVal("drive_folder_url");
  const schedule = getVal("posting_schedule");
  const notes = getVal("notes");

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-9 h-9 bg-slate-100 rounded-xl flex items-center justify-center">
          <Share2 className="w-5 h-5 text-slate-600" />
        </div>
        <h1 className="text-2xl font-semibold text-slate-900">Social Media</h1>
      </div>

      {folderUrl && (
        <a
          href={folderUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 bg-slate-900 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-800 transition-colors mb-6"
        >
          <ExternalLink className="w-4 h-4" />
          Open Content Folder in Google Drive
        </a>
      )}

      <div className="space-y-4">
        {schedule && (
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-slate-700 mb-2">Posting Schedule</h2>
            <p className="text-sm text-slate-600 whitespace-pre-wrap">{schedule}</p>
          </div>
        )}
        {notes && (
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-slate-700 mb-2">Notes from your team</h2>
            <p className="text-sm text-slate-600 whitespace-pre-wrap">{notes}</p>
          </div>
        )}
        {!folderUrl && !schedule && !notes && (
          <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-8 text-center">
            <p className="text-slate-400 text-sm">Social media content coming soon.</p>
          </div>
        )}
      </div>
    </div>
  );
}
