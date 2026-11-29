import type {
  Education,
  Experience,
  ExperienceSkill,
  Skill,
} from '@prisma/client'
import { Briefcase, Calendar, GraduationCap, MapPin } from 'lucide-react'

export type PublicExperienceWithSkills = Experience & {
  skills: (ExperienceSkill & { skill: Skill })[]
}

interface ExperienceEducationTimelineProps {
  experiences: PublicExperienceWithSkills[]
  educations: Education[]
}

function formatMonthYear(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
  })
}

export default function ExperienceEducationTimeline({
  experiences,
  educations,
}: ExperienceEducationTimelineProps) {
  return (
    <div className="bg-white dark:bg-[#090D16] border-b border-slate-200/80 dark:border-slate-800/80 transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24 grid grid-cols-1 lg:grid-cols-2 gap-14">
        {/* Experience Timeline */}
        <section id="experience" className="scroll-mt-24 space-y-8">
          <div className="space-y-2">
            <p className="text-xs font-mono font-semibold uppercase tracking-widest text-blue-600 dark:text-blue-400">
              03 // Career
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-3">
              <span className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-500/10 border border-blue-200/70 dark:border-blue-500/25 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Briefcase className="w-4 h-4" />
              </span>
              <span>Experience</span>
            </h2>
          </div>

          {experiences.length === 0 ? (
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-[#0F172A]/90 p-8 text-sm text-slate-500 dark:text-slate-400">
              No experience entries listed yet.
            </div>
          ) : (
            <div className="relative border-l border-slate-200 dark:border-slate-800 pl-6 sm:pl-8 space-y-8">
              {experiences.map((exp) => (
                <div key={exp.id} className="relative">
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[31px] sm:-left-[39px] top-1.5 w-3 h-3 rounded-full border-2 border-white dark:border-[#090D16] ${
                      exp.isCurrent
                        ? 'bg-blue-600 dark:bg-blue-500 ring-4 ring-blue-100 dark:ring-blue-500/25'
                        : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  />

                  <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-5 sm:p-6 space-y-3 shadow-sm hover:shadow-md hover:border-slate-300/80 dark:hover:border-slate-700 transition-all duration-300">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                          {exp.position}
                        </h3>
                        <p className="text-sm text-slate-700 dark:text-slate-300 font-medium">
                          {exp.company}
                        </p>
                      </div>

                      {exp.isCurrent && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-500/30">
                          Current
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                        {formatMonthYear(exp.startDate)} &ndash;{' '}
                        {exp.isCurrent
                          ? 'Present'
                          : exp.endDate
                            ? formatMonthYear(exp.endDate)
                            : 'Present'}
                      </span>

                      {exp.location && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                          {exp.location}
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-line">
                      {exp.description}
                    </p>

                    {exp.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {exp.skills.map(({ skill }) => (
                          <span
                            key={skill.id}
                            className="px-2.5 py-0.5 rounded-md text-[11px] font-mono font-medium bg-slate-100 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/70 text-slate-700 dark:text-slate-300"
                          >
                            {skill.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Education Timeline */}
        <section id="education" className="scroll-mt-24 space-y-8">
          <div className="space-y-2">
            <p className="text-xs font-mono font-semibold uppercase tracking-widest text-blue-600 dark:text-blue-400">
              04 // Academic
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-3">
              <span className="w-9 h-9 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200/70 dark:border-indigo-500/25 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <GraduationCap className="w-4 h-4" />
              </span>
              <span>Education</span>
            </h2>
          </div>

          {educations.length === 0 ? (
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-[#0F172A]/90 p-8 text-sm text-slate-500 dark:text-slate-400">
              No education entries listed yet.
            </div>
          ) : (
            <div className="relative border-l border-slate-200 dark:border-slate-800 pl-6 sm:pl-8 space-y-8">
              {educations.map((edu) => (
                <div key={edu.id} className="relative">
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[31px] sm:-left-[39px] top-1.5 w-3 h-3 rounded-full border-2 border-white dark:border-[#090D16] ${
                      edu.isCurrent
                        ? 'bg-blue-600 dark:bg-blue-500 ring-4 ring-blue-100 dark:ring-blue-500/25'
                        : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  />

                  <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-5 sm:p-6 space-y-3 shadow-sm hover:shadow-md hover:border-slate-300/80 dark:hover:border-slate-700 transition-all duration-300">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                          {edu.degree}
                        </h3>
                        <p className="text-sm text-slate-700 dark:text-slate-300 font-medium">
                          {edu.institution}
                        </p>
                        <p className="text-xs font-mono text-blue-600 dark:text-blue-400 mt-0.5">
                          {edu.fieldOfStudy}
                        </p>
                      </div>

                      {edu.isCurrent && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-500/30">
                          In Progress
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 text-xs font-mono text-slate-500 dark:text-slate-400">
                      <Calendar className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                      <span>
                        {formatMonthYear(edu.startDate)} &ndash;{' '}
                        {edu.isCurrent
                          ? 'Present'
                          : edu.endDate
                            ? formatMonthYear(edu.endDate)
                            : 'Completed'}
                      </span>
                    </div>

                    {edu.description && (
                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {edu.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
