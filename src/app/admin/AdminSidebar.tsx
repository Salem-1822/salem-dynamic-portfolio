'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  User,
  FolderGit2,
  Cpu,
  Briefcase,
  GraduationCap,
  FileText,
  Mail,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react'
import { adminLogoutAction } from './actions'
import { useAdminTransition } from './_components/AdminTransitionProvider'

interface AdminSidebarProps {
  adminEmail: string
  adminRole: string
}

const navItems = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'Profile', href: '/admin/profile', icon: User },
  { label: 'Projects', href: '/admin/projects', icon: FolderGit2 },
  { label: 'Skills', href: '/admin/skills', icon: Cpu },
  { label: 'Experience', href: '/admin/experience', icon: Briefcase },
  { label: 'Education', href: '/admin/education', icon: GraduationCap },
  { label: 'CV Manager', href: '/admin/cv', icon: FileText },
  { label: 'Messages', href: '/admin/messages', icon: Mail },
]

export default function AdminSidebar({ adminEmail, adminRole }: AdminSidebarProps) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const { startTransition } = useAdminTransition()

  const initials = adminEmail.slice(0, 2).toUpperCase()

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full">
      <div>
        {/* Brand Header (Icon Only) */}
        <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between">
          <Link
            href="/admin"
            onClick={() => {
              startTransition('/admin')
              setMobileOpen(false)
            }}
            aria-label="Admin Console — Home"
            className="inline-flex items-center justify-center rounded-[10px] group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/70"
          >
            <Image
              src="/images/sz-logo.png"
              alt="Admin Console"
              width={36}
              height={36}
              preload
              className="h-9 w-9 rounded-[10px] object-contain shrink-0 transition-transform duration-200 group-hover:scale-[1.04]"
            />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="p-3 space-y-1">
          <p className="px-3 pt-2 pb-1.5 text-[11px] font-mono font-medium uppercase tracking-wider text-slate-500">
            Workspace
          </p>
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive =
              item.href === '/admin'
                ? pathname === '/admin'
                : pathname.startsWith(item.href)

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => {
                  startTransition(item.href)
                  setMobileOpen(false)
                }}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all border ${
                  isActive
                    ? 'bg-blue-500/10 text-blue-400 border-blue-500/25 shadow-xs'
                    : 'text-slate-400 border-transparent hover:text-slate-100 hover:bg-slate-800/70'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-blue-400' : 'text-slate-500'
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>
      </div>

      {/* Bottom User Card & Actions */}
      <div className="p-3.5 border-t border-slate-800/80 bg-[#090D16]/60 space-y-3">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/80 border border-slate-800/90 transition-colors"
        >
          <span>View Public Site</span>
          <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
        </Link>

        <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg bg-slate-900/80 border border-slate-800/90">
          <div className="w-8 h-8 rounded-lg bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-xs font-semibold text-blue-300 shrink-0">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-slate-200 truncate" title={adminEmail}>
              {adminEmail}
            </p>
            <span className="inline-block text-[10px] font-mono font-medium text-blue-400">
              {adminRole}
            </span>
          </div>
        </div>

        <form action={adminLogoutAction}>
          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg border border-slate-800 hover:border-red-500/25 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </form>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile Header Bar */}
      <div className="md:hidden sticky top-0 z-30 bg-[#0F172A]/95 backdrop-blur-md border-b border-slate-800/80 px-4 py-3 flex items-center justify-between">
        <Link
          href="/admin"
          onClick={() => startTransition('/admin')}
          aria-label="Admin Console — Home"
          className="inline-flex items-center justify-center rounded-[10px]"
        >
          <Image
            src="/images/sz-logo.png"
            alt="Admin Console"
            width={32}
            height={32}
            preload
            className="h-8 w-8 rounded-[9px] object-contain shrink-0"
          />
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
          className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-[#0F172A] border-r border-slate-800/80 h-full overflow-y-auto">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Desktop Fixed-Height Sticky Sidebar */}
      <aside className="hidden md:block w-64 bg-[#0F172A]/95 border-r border-slate-800/80 shrink-0 sticky top-0 h-screen overflow-y-auto">
        {sidebarContent}
      </aside>
    </>
  )
}
