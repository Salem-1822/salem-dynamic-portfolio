'use client'

import { useState } from 'react'
import { Download, Menu, X } from 'lucide-react'

interface NavbarProps {
  fullName: string
  activeCv: {
    fileName: string
    fileUrl: string
  } | null
}

const navLinks = [
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Experience', href: '#experience' },
  { label: 'Education', href: '#education' },
  { label: 'Contact', href: '#contact' },
]

export default function Navbar({ fullName, activeCv }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const initials = fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Monogram */}
        <a
          href="#about"
          className="inline-flex items-center gap-2.5 group shrink-0"
        >
          <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-mono text-xs font-bold flex items-center justify-center tracking-tight shadow-xs group-hover:from-blue-700 group-hover:to-indigo-700 transition-all">
            {initials || 'SZ'}
          </span>
          <span className="text-sm font-semibold tracking-tight text-slate-900">
            {fullName}
          </span>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Desktop CV CTA + Mobile Toggle */}
        <div className="flex items-center gap-3">
          {activeCv && (
            <a
              href="/api/cv/download"
              download={activeCv.fileName}
              className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-xs hover:shadow transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download CV</span>
            </a>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="md:hidden p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200/80 bg-white/95 backdrop-blur-md px-4 py-4 space-y-1.5 shadow-lg">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100/80 transition-colors"
            >
              {link.label}
            </a>
          ))}

          {activeCv && (
            <div className="pt-2.5 mt-2 border-t border-slate-200/80">
              <a
                href="/api/cv/download"
                download={activeCv.fileName}
                onClick={() => setMobileOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 shadow-xs transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Download CV</span>
              </a>
            </div>
          )}
        </div>
      )}
    </header>
  )
}
