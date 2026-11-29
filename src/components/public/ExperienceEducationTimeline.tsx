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
    <div className="bg-black border-b border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 grid grid-cols-1 lg:grid-cols-2 gap-14">
        {/* Experience Timeline */}
        <section id="experience" className="scroll-mt-24 space-y-8">
          <div className="space-y-2">
            <p className="text-xs font-mono uppercase tracking-widest text-zinc-500">
              03 // Career
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-3">
              <Briefcase className="w-6 h-6 text-zinc-400" />
              <span>Experience</span>
            </h2>
          </div>

          {experiences.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-zinc-950 p-8 text-sm text-zinc-500">
              No experience entries listed yet.
            </div>
          ) : (
            <div className="relative border-l border-white/15 pl-6 sm:pl-8 space-y-8">
              {experiences.map((exp) => (
                <div key={exp.id} className="relative">
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[31px] sm:-left-[39px] top-1.5 w-3 h-3 rounded-full border-2 border-black ${
                      exp.isCurrent ? 'bg-white' : 'bg-zinc-600'
                    }`}
                  />

                  <div className="rounded-2xl border border-white/10 bg-zinc-950 p-5 sm:p-6 space-y-3 hover:border-white/25 transition-colors">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-semibold text-white">
                          {exp.position}
                        </h3>
                        <p className="text-sm text-zinc-300 font-medium">
                          {exp.company}
                        </p>
                      </div>

                      {exp.isCurrent && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-white text-black">
                          Current
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-zinc-500">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatMonthYear(exp.startDate)} &ndash;{' '}
                        {exp.isCurrent
                          ? 'Present'
                          : exp.endDate
                            ? formatMonthYear(exp.endDate)
                            : 'Present'}
                      </span>

                      {exp.location && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5" />
                          {exp.location}
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-zinc-400 leading-relaxed whitespace-pre-line">
                      {exp.description}
                    </p>

                    {exp.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {exp.skills.map(({ skill }) => (
                          <span
                            key={skill.id}
                            className="px-2.5 py-0.5 rounded-md text-[11px] font-mono bg-white/5 border border-white/10 text-zinc-300"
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
            <p className="text-xs font-mono uppercase tracking-widest text-zinc-500">
              04 // Academic
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-3">
              <GraduationCap className="w-6 h-6 text-zinc-400" />
              <span>Education</span>
            </h2>
          </div>

          {educations.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-zinc-950 p-8 text-sm text-zinc-500">
              No education entries listed yet.
            </div>
          ) : (
            <div className="relative border-l border-white/15 pl-6 sm:pl-8 space-y-8">
              {educations.map((edu) => (
                <div key={edu.id} className="relative">
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[31px] sm:-left-[39px] top-1.5 w-3 h-3 rounded-full border-2 border-black ${
                      edu.isCurrent ? 'bg-white' : 'bg-zinc-600'
                    }`}
                  />

                  <div className="rounded-2xl border border-white/10 bg-zinc-950 p-5 sm:p-6 space-y-3 hover:border-white/25 transition-colors">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-semibold text-white">
                          {edu.degree}
                        </h3>
                        <p className="text-sm text-zinc-300 font-medium">
                          {edu.institution}
                        </p>
                        <p className="text-xs font-mono text-zinc-400 mt-0.5">
                          {edu.fieldOfStudy}
                        </p>
                      </div>

                      {edu.isCurrent && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-white text-black">
                          In Progress
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 text-xs font-mono text-zinc-500">
                      <Calendar className="w-3.5 h-3.5" />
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
                      <p className="text-sm text-zinc-400 leading-relaxed">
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
