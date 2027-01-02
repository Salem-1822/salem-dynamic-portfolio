import { Mail, MapPin } from 'lucide-react'
import { GitHubIcon, LinkedInIcon } from './SocialIcons'

interface FooterProps {
  fullName: string
  location: string
  email: string
  githubUrl?: string | null
  linkedinUrl?: string | null
}

export default function Footer({
  fullName,
  location,
  email,
  githubUrl,
  linkedinUrl,
}: FooterProps) {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-white/60 dark:bg-[#090D16]/75 backdrop-blur-sm pt-10 pb-20 sm:pb-16 transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-500 dark:text-slate-400">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
          <span className="text-slate-900 dark:text-slate-100 font-semibold">
            &copy; {currentYear} {fullName}
          </span>
          <span className="text-slate-300 dark:text-slate-700">&bull;</span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
            {location}
          </span>
        </div>

        <div className="flex items-center gap-5">
          {githubUrl && (
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors inline-flex items-center gap-1.5"
            >
              <GitHubIcon className="w-4 h-4" />
              <span>GitHub</span>
            </a>
          )}

          {linkedinUrl && (
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors inline-flex items-center gap-1.5"
            >
              <LinkedInIcon className="w-4 h-4" />
              <span>LinkedIn</span>
            </a>
          )}

          <a
            href={`mailto:${email}`}
            aria-label="Email"
            className="text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors inline-flex items-center gap-1.5"
          >
            <Mail className="w-4 h-4" />
            <span>Email</span>
          </a>
        </div>
      </div>
    </footer>
  )
}
