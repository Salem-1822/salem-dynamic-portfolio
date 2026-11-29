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
  return (
    <footer className="border-t border-white/10 bg-black py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-zinc-500">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
          <span className="text-zinc-300 font-medium">
            &copy; 2026 {fullName}
          </span>
          <span className="text-zinc-700">&bull;</span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" />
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
              className="text-zinc-400 hover:text-white transition-colors inline-flex items-center gap-1.5"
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
              className="text-zinc-400 hover:text-white transition-colors inline-flex items-center gap-1.5"
            >
              <LinkedInIcon className="w-4 h-4" />
              <span>LinkedIn</span>
            </a>
          )}

          <a
            href={`mailto:${email}`}
            aria-label="Email"
            className="text-zinc-400 hover:text-white transition-colors inline-flex items-center gap-1.5"
          >
            <Mail className="w-4 h-4" />
            <span>Email</span>
          </a>
        </div>
      </div>
    </footer>
  )
}
