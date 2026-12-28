import { Suspense } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getCurrentAdmin } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import AdminPageHeader from './_components/AdminPageHeader'
import {
  LayoutDashboard,
  FolderGit2,
  Cpu,
  Mail,
  FileCheck,
  ShieldCheck,
  ArrowUpRight,
  Clock,
  Plus,
  User,
  Upload,
} from 'lucide-react'

function getAuditBadgeStyle(action: string): string {
  if (action.includes('DELETE') || action.includes('FAILED')) {
    return 'bg-red-500/10 text-red-400 border-red-500/20'
  }
  if (action.includes('CREATE') || action.includes('UPLOAD') || action === 'ADMIN_LOGIN') {
    return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
  }
  if (action.includes('UPDATE') || action.includes('ACTIVATE') || action.includes('MARK_')) {
    return 'bg-blue-500/10 text-blue-400 border-blue-500/25'
  }
  return 'bg-slate-800 text-slate-300 border-slate-700'
}

async function DashboardMetrics() {
  const admin = await getCurrentAdmin()
  if (!admin) {
    notFound()
  }

  const [totalProjects, totalSkills, unreadMessages, activeCV, recentLogs] =
    await Promise.all([
      prisma.project.count(),
      prisma.skill.count(),
      prisma.message.count({ where: { isRead: false } }),
      prisma.cV.findFirst({ where: { isActive: true } }),
      prisma.auditLog.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          admin: {
            select: { email: true },
          },
        },
      }),
    ])

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Overview"
        description="Monitor portfolio metrics, active resume status, and recent security audit events."
        icon={LayoutDashboard}
        actions={
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-medium text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>PostgreSQL Connected</span>
          </div>
        }
      />

      {/* KPI Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#0F172A]/90 border border-slate-800/80 rounded-xl p-5 hover:border-slate-700/80 transition-colors flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Total Projects</span>
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <FolderGit2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-end justify-between">
            <span className="text-3xl font-semibold tracking-tight text-slate-100">
              {totalProjects}
            </span>
            <Link
              href="/admin/projects"
              className="text-xs font-medium text-blue-400 hover:text-blue-300 inline-flex items-center gap-1 transition-colors"
            >
              <span>Manage</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="bg-[#0F172A]/90 border border-slate-800/80 rounded-xl p-5 hover:border-slate-700/80 transition-colors flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Technical Skills</span>
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <Cpu className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-end justify-between">
            <span className="text-3xl font-semibold tracking-tight text-slate-100">
              {totalSkills}
            </span>
            <Link
              href="/admin/skills"
              className="text-xs font-medium text-blue-400 hover:text-blue-300 inline-flex items-center gap-1 transition-colors"
            >
              <span>Manage</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="bg-[#0F172A]/90 border border-slate-800/80 rounded-xl p-5 hover:border-slate-700/80 transition-colors flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Unread Inquiries</span>
            <div
              className={`w-8 h-8 rounded-lg border flex items-center justify-center ${
                unreadMessages > 0
                  ? 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                  : 'bg-slate-800/80 border-slate-700/60 text-slate-400'
              }`}
            >
              <Mail className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-end justify-between">
            <span
              className={`text-3xl font-semibold tracking-tight ${
                unreadMessages > 0 ? 'text-amber-400' : 'text-slate-100'
              }`}
            >
              {unreadMessages}
            </span>
            <Link
              href="/admin/messages"
              className="text-xs font-medium text-blue-400 hover:text-blue-300 inline-flex items-center gap-1 transition-colors"
            >
              <span>Inbox</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="bg-[#0F172A]/90 border border-slate-800/80 rounded-xl p-5 hover:border-slate-700/80 transition-colors flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Active CV Status</span>
            <div
              className={`w-8 h-8 rounded-lg border flex items-center justify-center ${
                activeCV
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                  : 'bg-slate-800/80 border-slate-700/60 text-slate-400'
              }`}
            >
              <FileCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-end justify-between gap-2">
            <span
              className={`text-sm font-medium truncate ${
                activeCV ? 'text-emerald-400' : 'text-slate-500'
              }`}
              title={activeCV?.fileName || 'No active CV'}
            >
              {activeCV ? activeCV.fileName : 'No active CV'}
            </span>
            <Link
              href="/admin/cv"
              className="text-xs font-medium text-blue-400 hover:text-blue-300 inline-flex items-center gap-1 shrink-0 transition-colors"
            >
              <span>Update</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Link
          href="/admin/projects"
          className="flex items-center justify-between p-4 rounded-xl bg-[#0F172A]/90 border border-slate-800/80 hover:border-blue-500/40 hover:bg-slate-900/70 transition-all group"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
              <Plus className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-100">Publish Project</p>
              <p className="text-xs text-slate-500">Add a case study & cover</p>
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-600 group-hover:text-blue-400 transition-colors" />
        </Link>

        <Link
          href="/admin/cv"
          className="flex items-center justify-between p-4 rounded-xl bg-[#0F172A]/90 border border-slate-800/80 hover:border-blue-500/40 hover:bg-slate-900/70 transition-all group"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
              <Upload className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-100">Upload Resume</p>
              <p className="text-xs text-slate-500">Manage PDF versions</p>
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-600 group-hover:text-blue-400 transition-colors" />
        </Link>

        <Link
          href="/admin/profile"
          className="flex items-center justify-between p-4 rounded-xl bg-[#0F172A]/90 border border-slate-800/80 hover:border-blue-500/40 hover:bg-slate-900/70 transition-all group"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
              <User className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-100">Update Bio</p>
              <p className="text-xs text-slate-500">Edit headline & links</p>
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-600 group-hover:text-blue-400 transition-colors" />
        </Link>
      </div>

      {/* Audit Log Table */}
      <div className="bg-[#0F172A]/90 border border-slate-800/80 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800/80 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-blue-400" />
            <h2 className="text-sm font-semibold text-slate-100">
              Recent Activity & Audit Log
            </h2>
          </div>
          <span className="text-xs text-slate-500">Latest 10 events</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-950/70 text-slate-400 text-xs font-medium border-b border-slate-800/80">
              <tr>
                <th className="px-6 py-3">Action</th>
                <th className="px-6 py-3">Resource</th>
                <th className="px-6 py-3">Entity ID</th>
                <th className="px-6 py-3">Admin</th>
                <th className="px-6 py-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {recentLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-sm text-slate-500">
                    No audit events recorded yet.
                  </td>
                </tr>
              ) : (
                recentLogs.map((log) => (
                  <tr
                    key={log.id}
                    className="hover:bg-slate-900/50 transition-colors"
                  >
                    <td className="px-6 py-3.5">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-mono font-medium border ${getAuditBadgeStyle(
                          log.action
                        )}`}
                      >
                        {log.action}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-slate-300 text-xs font-medium">
                      {log.entityType}
                    </td>
                    <td className="px-6 py-3.5 text-slate-500 text-xs font-mono">
                      {log.entityId ? `${log.entityId.slice(0, 12)}â€¦` : 'â€”'}
                    </td>
                    <td className="px-6 py-3.5 text-slate-400 text-xs">
                      {log.admin?.email ?? 'System'}
                    </td>
                    <td className="px-6 py-3.5 text-slate-500 text-xs whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-600" />
                        {new Date(log.createdAt).toLocaleString()}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-sm text-slate-500">Loading dashboard metrics...</div>
      }
    >
      <DashboardMetrics />
    </Suspense>
  )
}
