'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Download, Menu, Moon, Sun, X } from 'lucide-react'
import { useTheme } from './ThemeProvider'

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
  const { theme, toggleTheme } = useTheme()

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-[#090D16]/85 backdrop-blur-md transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <a
          href="#about"
          aria-label={`${fullName} — Home`}
          className="inline-flex items-center justify-center group shrink-0 rounded-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/70 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#090D16]"
        >
          <Image
            src="/images/sz-logo.png"
            alt={fullName}
            width={36}
            height={36}
            preload
            className="h-9 w-9 rounded-[10px] object-contain shrink-0 transition-transform duration-200 group-hover:scale-[1.04]"
          />
        </a>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Theme Toggle + Desktop CV CTA + Mobile Toggle */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={theme === 'dark'}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="group/theme relative w-9 h-9 rounded-lg border bg-slate-100 hover:bg-slate-200/80 text-slate-700 border-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-800 dark:text-amber-300 dark:border-slate-700/80 flex items-center justify-center transition-colors cursor-pointer"
          >
            <span className="relative w-4 h-4 block">
              <Sun className="absolute inset-0 w-4 h-4 transition-all duration-300 rotate-90 scale-0 opacity-0 dark:rotate-0 dark:scale-100 dark:opacity-100 group-hover/theme:dark:rotate-12" />
              <Moon className="absolute inset-0 w-4 h-4 transition-all duration-300 rotate-0 scale-100 opacity-100 dark:-rotate-90 dark:scale-0 dark:opacity-0 group-hover/theme:-rotate-12" />
            </span>
          </button>

          {activeCv && (
            <a
              href="/api/cv/download"
              download={activeCv.fileName}
              className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-blue-600 dark:bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 dark:hover:bg-blue-500 shadow-xs hover:shadow transition-all"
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
            className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200/80 dark:border-slate-800/80 bg-white/95 dark:bg-[#090D16]/95 backdrop-blur-md px-4 py-4 space-y-1.5 shadow-lg">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="flex items-center min-h-[44px] px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/70 transition-colors"
            >
              {link.label}
            </a>
          ))}

          <button
            type="button"
            onClick={() => {
              toggleTheme()
              setMobileOpen(false)
            }}
            className="w-full min-h-[44px] flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
          >
            <span>{theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-300" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600" />
            )}
          </button>

          {activeCv && (
            <div className="pt-2.5 mt-2 border-t border-slate-200/80 dark:border-slate-800/80">
              <a
                href="/api/cv/download"
                download={activeCv.fileName}
                onClick={() => setMobileOpen(false)}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 dark:hover:bg-blue-500 shadow-xs transition-colors"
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
