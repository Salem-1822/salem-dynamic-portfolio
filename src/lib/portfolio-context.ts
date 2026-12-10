import { prisma } from './prisma'

export const CONTACT_FALLBACK_EMAIL = 'salemzaafrou@gmail.com'
const CONTEXT_CACHE_TTL_MS = 60 * 1000 // 60 seconds

export interface PortfolioContextCache {
  context: string
  contactEmail: string
  expiresAt: number
}

let cachedPortfolio: PortfolioContextCache | null = null
let pendingContextBuild: Promise<PortfolioContextCache> | null = null
let contextCacheVersion = 0

function formatMonthYear(date: Date): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  })
}

async function buildPortfolioContextFromDb(): Promise<PortfolioContextCache> {
  const [profile, skills, projects, experiences, educations, activeCv] =
    await Promise.all([
      prisma.profile.findFirst(),
      prisma.skill.findMany({
        orderBy: [
          { category: 'asc' },
          { displayOrder: 'asc' },
          { name: 'asc' },
        ],
      }),
      prisma.project.findMany({
        orderBy: [
          { featured: 'desc' },
          { displayOrder: 'asc' },
          { createdAt: 'desc' },
        ],
        include: {
          skills: {
            include: {
              skill: {
                select: { name: true, category: true },
              },
            },
          },
        },
      }),
      prisma.experience.findMany({
        orderBy: [{ displayOrder: 'asc' }, { startDate: 'desc' }],
        include: {
          skills: {
            include: {
              skill: {
                select: { name: true },
              },
            },
          },
        },
      }),
      prisma.education.findMany({
        orderBy: [{ displayOrder: 'asc' }, { startDate: 'desc' }],
      }),
      prisma.cV.findFirst({
        where: { isActive: true },
        orderBy: { uploadedAt: 'desc' },
        select: { fileName: true },
      }),
    ])

  const contactEmail = profile?.email || CONTACT_FALLBACK_EMAIL

  const skillsByCategory = new Map<string, string[]>()
  for (const s of skills) {
    const label = s.level !== null ? `${s.name} (${s.level}%)` : s.name
    const existing = skillsByCategory.get(s.category) ?? []
    existing.push(label)
    skillsByCategory.set(s.category, existing)
  }

  const skillLines =
    skillsByCategory.size > 0
      ? Array.from(skillsByCategory.entries())
          .map(([cat, items]) => `- ${cat}: ${items.join(', ')}`)
          .join('\n')
      : '- Not yet listed.'

  const projectLines =
    projects.length > 0
      ? projects
          .map((p) => {
            const tech = p.skills.map((ps) => ps.skill.name).join(', ')
            const links = [
              p.liveUrl ? `Live URL: ${p.liveUrl}` : null,
              p.githubUrl ? `GitHub: ${p.githubUrl}` : null,
            ]
              .filter(Boolean)
              .join(' | ')
            return [
              `- ${p.title} (${p.status}${p.featured ? ', Featured' : ''}) [/${p.slug}]`,
              `  Description: ${p.description}`,
              tech ? `  Tech Stack: ${tech}` : null,
              links ? `  Links: ${links}` : null,
            ]
              .filter(Boolean)
              .join('\n')
          })
          .join('\n')
      : '- No public projects currently listed.'

  const experienceLines =
    experiences.length > 0
      ? experiences
          .map((exp) => {
            const period = `${formatMonthYear(exp.startDate)} - ${
              exp.isCurrent
                ? 'Present'
                : exp.endDate
                  ? formatMonthYear(exp.endDate)
                  : 'Present'
            }`
            const stack = exp.skills.map((es) => es.skill.name).join(', ')
            return [
              `- ${exp.position} at ${exp.company} (${period}${exp.location ? `, ${exp.location}` : ''})`,
              `  Details: ${exp.description}`,
              stack ? `  Technologies: ${stack}` : null,
            ]
              .filter(Boolean)
              .join('\n')
          })
          .join('\n')
      : '- No experience entries listed.'

  const educationLines =
    educations.length > 0
      ? educations
          .map((edu) => {
            const period = `${formatMonthYear(edu.startDate)} - ${
              edu.isCurrent
                ? 'Present'
                : edu.endDate
                  ? formatMonthYear(edu.endDate)
                  : 'Completed'
            }`
            return `- ${edu.degree} in ${edu.fieldOfStudy} at ${edu.institution} (${period})${
              edu.description ? ` — ${edu.description}` : ''
            }`
          })
          .join('\n')
      : '- No education entries listed.'

  const context = [
    'PROFILE:',
    `Name: ${profile?.fullName || 'Salem Zaafrou'}`,
    `Headline: ${profile?.headline || 'Full-Stack Web Developer & Cybersecurity Enthusiast'}`,
    `Location: ${profile?.location || 'Marrakech, Morocco'}`,
    `Email: ${contactEmail}`,
    profile?.phone ? `Phone: ${profile.phone}` : null,
    profile?.githubUrl ? `GitHub: ${profile.githubUrl}` : null,
    profile?.linkedinUrl ? `LinkedIn: ${profile.linkedinUrl}` : null,
    `Bio: ${profile?.bio || 'Full-Stack Web Developer & Cybersecurity Enthusiast building secure, scalable web applications.'}`,
    `Availability: Actively available for Full-Stack Developer & Cybersecurity roles and collaborations.`,
    `Resume / CV: ${activeCv ? `Available for direct download on the portfolio (${activeCv.fileName})` : 'Contact directly via email or the Contact form.'}`,
    '',
    'TECHNICAL SKILLS:',
    skillLines,
    '',
    'PROJECTS:',
    projectLines,
    '',
    'EXPERIENCE:',
    experienceLines,
    '',
    'EDUCATION:',
    educationLines,
  ]
    .filter((line): line is string => line !== null)
    .join('\n')

  return {
    context,
    contactEmail,
    expiresAt: Date.now() + CONTEXT_CACHE_TTL_MS,
  }
}

export async function getCachedPortfolioContext(): Promise<PortfolioContextCache> {
  if (cachedPortfolio && Date.now() < cachedPortfolio.expiresAt) {
    return cachedPortfolio
  }

  if (!pendingContextBuild) {
    const requestVersion = contextCacheVersion
    pendingContextBuild = buildPortfolioContextFromDb()
      .then((result) => {
        if (requestVersion === contextCacheVersion) {
          cachedPortfolio = result
        }
        return result
      })
      .finally(() => {
        if (requestVersion === contextCacheVersion) {
          pendingContextBuild = null
        }
      })
  }

  return pendingContextBuild
}

export function getCachedFallbackEmail(): string {
  return cachedPortfolio?.contactEmail || CONTACT_FALLBACK_EMAIL
}

export function invalidatePortfolioContextCache(): void {
  contextCacheVersion += 1
  cachedPortfolio = null
  pendingContextBuild = null
}
