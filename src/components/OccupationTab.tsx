import React, { useState } from 'react';
import { Briefcase, Cpu, GraduationCap, Building2 } from 'lucide-react';
import { BUSINESS_INDUSTRIES, CAREER_CATALOG, SKILL_DEFINITIONS, UNIVERSITY_MAJORS } from '../engine/worldData';
import { BusinessIndustry, EducationTier, GameState, SkillId } from '../types/game';

interface OccupationTabProps {
  state: GameState;
  onEnroll: (tier: EducationTier, major?: string) => void;
  onDropOut: () => void;
  onStudyHarder: () => void;
  onJoinClub: (club: string) => void;
  onSkipSchool: () => void;
  onInteractClassmate: (action: 'befriend' | 'compliment' | 'prank') => void;
  onUpdateStudyEffort: (effort: number) => void;
  onToggleAiTutor: () => void;
  onApplyJob: (jobId: string) => void;
  onWorkHarder: () => void;
  onKissUpSupervisor: () => void;
  onAskPromotion: () => void;
  onAskRaise: () => void;
  onTakeSickDay: () => void;
  onNetwork: () => void;
  onRetire: () => void;
  onInteractCoworker: (action: 'chat' | 'prank' | 'report_hr') => void;
  onUpdateWorkHours: (hours: number) => void;
  onToggleAiCopilot: () => void;
  onQuitJob: () => void;
  onFoundBusiness: (name: string, industry: BusinessIndustry, capital: number) => void;
  onBusinessRound: (action: 'vc_round' | 'ipo') => void;
  onTrainSkill: (skillId: SkillId) => void;
  onFameAction: (action: 'fame_book' | 'fame_commercial' | 'fame_talkshow' | 'fame_photoshoot') => void;
}

const SCHOOL_CLUBS = ['Track Team', 'Chess Club', 'Drama Club', 'Student Council', 'Debate Team', 'Coding Club'];

export const OccupationTab: React.FC<OccupationTabProps> = ({
  state,
  onEnroll,
  onDropOut,
  onStudyHarder,
  onJoinClub,
  onSkipSchool,
  onInteractClassmate,
  onUpdateStudyEffort,
  onToggleAiTutor,
  onApplyJob,
  onWorkHarder,
  onKissUpSupervisor,
  onAskPromotion,
  onAskRaise,
  onTakeSickDay,
  onNetwork,
  onRetire,
  onInteractCoworker,
  onUpdateWorkHours,
  onToggleAiCopilot,
  onQuitJob,
  onFoundBusiness,
  onBusinessRound,
  onTrainSkill,
  onFameAction,
}) => {
  const [subTab, setSubTab] = useState<'career' | 'education' | 'business' | 'skills'>(() =>
    state.education.enrolled && state.career.track === 'Unemployed' ? 'education' : 'career'
  );
  const [selectedMajor, setSelectedMajor] = useState(UNIVERSITY_MAJORS[0]);
  const [bizName, setBizName] = useState('Chronos AI Labs');
  const [bizIndustry, setBizIndustry] = useState<BusinessIndustry>('AI Lab & Models');
  const [bizCapital, setBizCapital] = useState(25000);
  const [careerFilter, setCareerFilter] = useState<'all' | 'special' | 'standard'>('all');
  const [interviewJob, setInterviewJob] = useState<{ id: string; title: string; employer: string } | null>(null);
  const [interviewFeedback, setInterviewFeedback] = useState<string | null>(null);

  const filteredJobs = CAREER_CATALOG.filter((j) => {
    if (careerFilter === 'special') return j.isSpecial;
    if (careerFilter === 'standard') return !j.isSpecial;
    return true;
  });

  const schoolGrades = state.education.grades ?? Math.round(state.education.gpa * 25);
  const schoolPopularity = state.education.popularity ?? 55;
  const supRelation = state.career.supervisorRelation ?? 65;
  const activeCatalog = CAREER_CATALOG.find((c) => c.employer === state.career.employer && c.track === state.career.track);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl">
        {[
          { id: 'career', label: 'Jobs', icon: Briefcase },
          { id: 'education', label: 'School', icon: GraduationCap },
          { id: 'business', label: 'Business', icon: Building2 },
          { id: 'skills', label: 'Skills', icon: Cpu },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id as typeof subTab)}
              className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {subTab === 'career' && (
        <div className="space-y-4">
          {/* Active Career Panel (BitLife Workplace Loop) */}
          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-xs text-[var(--text-muted)]">Current Occupation · {state.career.track}</div>
                <h3 className="text-lg font-bold">{state.career.title}</h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  {state.career.employer}
                  {state.career.track !== 'Unemployed' && (
                    <> · <span className="font-mono-tabular font-semibold">${state.career.salary.toLocaleString()}/yr</span></>
                  )}
                </p>
              </div>

              {state.career.track !== 'Unemployed' && (
                <div className="flex items-center gap-2">
                  {state.age >= 65 && (
                    <button
                      type="button"
                      onClick={onRetire}
                      className="px-3 py-2 rounded-lg text-xs font-semibold border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10 cursor-pointer"
                    >
                      Retire (Pension)
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onQuitJob}
                    className="px-3 py-2 rounded-lg text-xs font-semibold border border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                  >
                    Resign
                  </button>
                </div>
              )}
            </div>

            {state.career.track !== 'Unemployed' && (
              <>
                {activeCatalog?.ladder && activeCatalog.ladder.length > 1 && (
                  <div className="text-[11px] text-[var(--text-muted)] bg-[var(--bg-subtle)]/70 px-3 py-2 rounded-xl">
                    <span className="font-bold text-[var(--text-secondary)]">Career Ladder (Rung {state.career.rankLevel}/{activeCatalog.ladder.length}): </span>
                    {activeCatalog.ladder.join(' → ')}
                  </div>
                )}

                {/* Performance & Supervisor Meters */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[var(--border-hairline)]">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold">Job Performance</span>
                      <span className="font-mono-tabular font-bold">{state.career.performance}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${state.career.performance >= 70 ? 'bg-emerald-500' : state.career.performance >= 40 ? 'bg-amber-500' : 'bg-rose-500'}`}
                        style={{ width: `${state.career.performance}%` }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold">Supervisor ({state.career.supervisorName ?? 'Manager'})</span>
                      <span className="font-mono-tabular font-bold">{supRelation}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${supRelation >= 60 ? 'bg-emerald-500' : supRelation >= 35 ? 'bg-amber-500' : 'bg-rose-500'}`}
                        style={{ width: `${supRelation}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Classic BitLife Job Actions */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={onWorkHarder}
                    className="min-h-[42px] px-3 rounded-xl text-xs font-bold bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] hover:opacity-95 cursor-pointer"
                  >
                    Work Harder
                  </button>
                  <button
                    type="button"
                    onClick={onKissUpSupervisor}
                    className="min-h-[42px] px-3 rounded-xl text-xs font-bold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] cursor-pointer"
                  >
                    Kiss Up to Boss
                  </button>
                  <button
                    type="button"
                    onClick={onAskPromotion}
                    className="min-h-[42px] px-3 rounded-xl text-xs font-bold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] cursor-pointer"
                  >
                    Ask for Promotion
                  </button>
                  <button
                    type="button"
                    onClick={onAskRaise}
                    className="min-h-[42px] px-3 rounded-xl text-xs font-bold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] cursor-pointer"
                  >
                    Ask for a Raise
                  </button>
                  <button
                    type="button"
                    onClick={onTakeSickDay}
                    className="min-h-[42px] px-3 rounded-xl text-xs font-bold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] cursor-pointer"
                  >
                    Take Sick Day
                  </button>
                  <button
                    type="button"
                    onClick={onNetwork}
                    className="min-h-[42px] px-3 rounded-xl text-xs font-bold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] cursor-pointer"
                  >
                    Network
                  </button>
                </div>

                {/* Coworker Interactions */}
                <div className="pt-2 border-t border-[var(--border-hairline)] space-y-2">
                  <div className="text-xs font-semibold text-[var(--text-muted)]">Coworkers</div>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => onInteractCoworker('chat')}
                      className="min-h-[36px] px-2.5 rounded-lg text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] cursor-pointer"
                    >
                      Breakroom Chat
                    </button>
                    <button
                      type="button"
                      onClick={() => onInteractCoworker('prank')}
                      className="min-h-[36px] px-2.5 rounded-lg text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] cursor-pointer"
                    >
                      Office Prank
                    </button>
                    <button
                      type="button"
                      onClick={() => onInteractCoworker('report_hr')}
                      className="min-h-[36px] px-2.5 rounded-lg text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] cursor-pointer"
                    >
                      Report to HR
                    </button>
                  </div>
                </div>

                <details className="pt-2 border-t border-[var(--border-hairline)] text-xs">
                  <summary className="cursor-pointer font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                    Schedule &amp; Work Settings ({state.career.workHours}h/wk · Burnout {state.career.burnout}%)
                  </summary>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3">
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span>Weekly Hours</span>
                        <span className="font-mono-tabular font-semibold">{state.career.workHours}h/wk</span>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={75}
                        value={state.career.workHours}
                        onChange={(e) => onUpdateWorkHours(Number(e.target.value))}
                        aria-label="Weekly work hours"
                        className="w-full accent-[var(--accent-primary)]"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 bg-[var(--bg-subtle)] px-3 py-2 rounded-xl">
                      <span>AI Work Assistant</span>
                      <button
                        type="button"
                        onClick={onToggleAiCopilot}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                          state.career.aiCopilotActive
                            ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]'
                            : 'bg-[var(--bg-surface)] border border-[var(--border-hairline)]'
                        }`}
                      >
                        {state.career.aiCopilotActive ? 'Active' : 'Enable'}
                      </button>
                    </div>
                  </div>
                </details>
              </>
            )}
          </div>

          {/* Fame Actions when Famous */}
          {state.stats.fame >= 25 && (
            <div className="bg-[var(--bg-surface)] border border-amber-500/40 rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold">Fame &amp; Press</h3>
                  <p className="text-xs text-[var(--text-muted)]">Monetize your {state.stats.fame}% Fame with media appearances.</p>
                </div>
                <span className="text-xs font-mono-tabular font-bold text-amber-600 dark:text-amber-400">
                  Fame {state.stats.fame}%
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button type="button" onClick={() => onFameAction('fame_book')} className="p-2.5 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] cursor-pointer">
                  <div className="text-xs font-bold">Write Book</div>
                  <div className="text-[11px] text-[var(--text-muted)]">Royalties · +Fame</div>
                </button>
                <button type="button" onClick={() => onFameAction('fame_commercial')} className="p-2.5 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] cursor-pointer">
                  <div className="text-xs font-bold">Commercial</div>
                  <div className="text-[11px] text-[var(--text-muted)]">Big payout</div>
                </button>
                <button type="button" onClick={() => onFameAction('fame_talkshow')} className="p-2.5 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] cursor-pointer">
                  <div className="text-xs font-bold">Talk Show</div>
                  <div className="text-[11px] text-[var(--text-muted)]">+8 Fame · Viral</div>
                </button>
                <button type="button" onClick={() => onFameAction('fame_photoshoot')} className="p-2.5 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] cursor-pointer">
                  <div className="text-xs font-bold">Photo Shoot</div>
                  <div className="text-[11px] text-[var(--text-muted)]">+Fame &amp; Looks</div>
                </button>
              </div>
            </div>
          )}

          {/* Job Market */}
          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold">Job Listings</h3>
                <p className="text-xs text-[var(--text-muted)]">Apply for standard careers or special paths like Actor, Athlete, Mafia &amp; Astronaut.</p>
              </div>
              <div className="flex gap-1 bg-[var(--bg-subtle)] p-1 rounded-lg">
                {(['all', 'special', 'standard'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setCareerFilter(f)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold capitalize cursor-pointer ${
                      careerFilter === f ? 'bg-[var(--bg-surface)] shadow-sm' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredJobs.map((job) => {
                const ageOk = state.age >= job.minAge;
                const degOk = !job.requiresDegree || state.education.completedDegrees.includes(job.requiresDegree);
                const smartsOk = !job.minSmarts || state.stats.smarts >= job.minSmarts;
                const looksOk = !job.minLooks || state.stats.looks >= job.minLooks;
                const charismaOk = !job.minCharisma || state.stats.charisma >= job.minCharisma;
                const eligible = ageOk && degOk && smartsOk && looksOk && charismaOk && state.prisonYearsLeft === 0;

                return (
                  <div key={job.id} className="p-3.5 rounded-xl border border-[var(--border-hairline)] flex flex-col justify-between gap-2.5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold">{job.title}</span>
                        <span className="text-xs font-mono-tabular font-semibold text-emerald-600 dark:text-emerald-400">
                          ${job.baseSalary.toLocaleString()}/yr
                        </span>
                      </div>
                      <div className="text-xs text-[var(--text-muted)] mt-0.5">
                        {job.categoryLabel ?? job.track} · {job.employer}
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] mt-1">{job.description}</p>
                      <div className="text-[11px] text-[var(--text-muted)] mt-1">
                        Req: Age {job.minAge}+
                        {job.requiresDegree ? ` · ${job.requiresDegree}` : ''}
                        {job.minSmarts ? ` · Smarts ${job.minSmarts}+` : ''}
                        {job.minLooks ? ` · Looks ${job.minLooks}+` : ''}
                        {job.minCharisma ? ` · Charisma ${job.minCharisma}+` : ''}
                        {job.requiresCleanRecord ? ` · Clean Record` : ''}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!eligible}
                      onClick={() => {
                        setInterviewFeedback(null);
                        setInterviewJob({ id: job.id, title: job.title, employer: job.employer });
                      }}
                      className="w-full min-h-[38px] rounded-lg text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-primary-fg)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      {eligible ? 'Apply & Interview' : 'Requirements Not Met'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {subTab === 'education' && (
        <div className="space-y-4">
          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs text-[var(--text-muted)]">Education</div>
                <h3 className="text-lg font-bold">
                  {state.education.enrolled ? state.education.tier : state.age < 5 ? 'Not School Age Yet' : state.education.tier}
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  GPA <span className="font-mono-tabular font-semibold">{state.education.gpa.toFixed(2)}</span> · Student Debt{' '}
                  <span className="font-mono-tabular font-semibold">${state.education.studentDebt.toLocaleString()}</span>
                </p>
              </div>
              {state.education.enrolled && state.age >= 16 && (
                <button
                  type="button"
                  onClick={onDropOut}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                >
                  Drop Out
                </button>
              )}
            </div>

            {state.education.enrolled && (
              <>
                {/* Grades & Popularity Bars */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[var(--border-hairline)]">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold">Grades</span>
                      <span className="font-mono-tabular font-bold">{schoolGrades}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${schoolGrades >= 70 ? 'bg-emerald-500' : schoolGrades >= 45 ? 'bg-amber-500' : 'bg-rose-500'}`}
                        style={{ width: `${schoolGrades}%` }}
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold">Popularity</span>
                      <span className="font-mono-tabular font-bold">{schoolPopularity}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-sky-500"
                        style={{ width: `${schoolPopularity}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* BitLife School Actions */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={onStudyHarder}
                    className="min-h-[42px] px-3 rounded-xl text-xs font-bold bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] hover:opacity-95 cursor-pointer"
                  >
                    Study Harder
                  </button>
                  <button
                    type="button"
                    onClick={onSkipSchool}
                    className="min-h-[42px] px-3 rounded-xl text-xs font-bold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] cursor-pointer"
                  >
                    Skip Class
                  </button>
                </div>

                {/* Classmates */}
                <div className="pt-2 border-t border-[var(--border-hairline)] space-y-2">
                  <div className="text-xs font-semibold text-[var(--text-muted)]">Classmates</div>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => onInteractClassmate('befriend')}
                      className="min-h-[36px] px-2.5 rounded-lg text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] cursor-pointer"
                    >
                      Make Friend
                    </button>
                    <button
                      type="button"
                      onClick={() => onInteractClassmate('compliment')}
                      className="min-h-[36px] px-2.5 rounded-lg text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] cursor-pointer"
                    >
                      Compliment
                    </button>
                    <button
                      type="button"
                      onClick={() => onInteractClassmate('prank')}
                      className="min-h-[36px] px-2.5 rounded-lg text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] cursor-pointer"
                    >
                      Pull Prank
                    </button>
                  </div>
                </div>

                {/* School Clubs */}
                <div className="pt-2 border-t border-[var(--border-hairline)] space-y-2">
                  <div className="text-xs font-semibold text-[var(--text-muted)]">
                    Clubs &amp; Activities {state.education.clubs.length > 0 ? `(${state.education.clubs.join(', ')})` : ''}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {SCHOOL_CLUBS.map((club) => {
                      const joined = state.education.clubs.includes(club);
                      return (
                        <button
                          key={club}
                          type="button"
                          disabled={joined}
                          onClick={() => onJoinClub(club)}
                          className="min-h-[36px] px-2.5 rounded-lg text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] disabled:opacity-45 cursor-pointer"
                        >
                          {joined ? `${club} (Joined)` : `Join ${club}`}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            <details className="pt-2 border-t border-[var(--border-hairline)] text-xs">
              <summary className="cursor-pointer font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                Study Intensity ({state.education.studyEffort}%) &amp; Study Tutor
              </summary>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span>Study Effort</span>
                    <span className="font-mono-tabular font-semibold">{state.education.studyEffort}%</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={state.education.studyEffort}
                    onChange={(e) => onUpdateStudyEffort(Number(e.target.value))}
                    aria-label="Study effort"
                    className="w-full accent-[var(--accent-primary)]"
                  />
                </div>
                <div className="flex items-center justify-between bg-[var(--bg-subtle)] px-3 py-2 rounded-xl">
                  <span>Personal Study Tutor</span>
                  <button
                    type="button"
                    onClick={onToggleAiTutor}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                      state.education.aiTutorActive
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]'
                        : 'bg-[var(--bg-surface)] border border-[var(--border-hairline)]'
                    }`}
                  >
                    {state.education.aiTutorActive ? 'Active' : 'Activate'}
                  </button>
                </div>
              </div>
            </details>

            {state.age >= 18 && !state.education.enrolled && state.prisonYearsLeft === 0 && (
              <div className="space-y-3 pt-2 border-t border-[var(--border-hairline)]">
                <div>
                  <label htmlFor="univ-major" className="block text-xs font-semibold mb-1">Select University Major</label>
                  <select
                    id="univ-major"
                    value={selectedMajor}
                    onChange={(e) => setSelectedMajor(e.target.value)}
                    className="w-full sm:w-80 px-3 py-2 rounded-lg text-sm bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
                  >
                    {UNIVERSITY_MAJORS.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(['Community College', 'State University', 'Elite University', 'Medical School', 'Law School', 'Business School (MBA)'] as EducationTier[]).map((tier) => {
                    const isGrad = tier === 'Medical School' || tier === 'Law School' || tier === 'Business School (MBA)';
                    const alreadyCompleted = isGrad
                      ? state.education.completedDegrees.includes(tier)
                      : state.education.completedDegrees.includes(selectedMajor);
                    return (
                      <button
                        key={tier}
                        type="button"
                        disabled={alreadyCompleted}
                        onClick={() => onEnroll(tier, selectedMajor)}
                        className="p-3.5 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      >
                        <div className="text-sm font-bold">{tier}</div>
                        <div className="text-xs text-[var(--text-muted)] mt-0.5">
                          {alreadyCompleted
                            ? 'Already Completed'
                            : tier === 'Elite University'
                            ? 'Grades 78%+ or Smarts 75+'
                            : tier === 'Medical School' || tier === 'Law School'
                            ? 'Smarts 68+ recommended'
                            : state.stats.smarts >= 85
                            ? 'Eligible for Scholarship'
                            : 'Student loans available'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {state.education.completedDegrees.length > 0 && (
              <div className="text-xs text-[var(--text-secondary)]">
                Degrees: {state.education.completedDegrees.join(' · ')}
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'business' && (
        <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-4 sm:p-5 space-y-4">
          {!state.business ? (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold">Start a Business</h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Found a startup, raise venture capital, and ring the bell at IPO. Requires Age 18+ and $10,000+ cash.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="biz-name" className="block text-xs font-semibold mb-1">Company Name</label>
                  <input
                    id="biz-name"
                    type="text"
                    value={bizName}
                    onChange={(e) => setBizName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg text-sm bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
                  />
                </div>
                <div>
                  <label htmlFor="biz-ind" className="block text-xs font-semibold mb-1">Industry</label>
                  <select
                    id="biz-ind"
                    value={bizIndustry}
                    onChange={(e) => setBizIndustry(e.target.value as BusinessIndustry)}
                    className="w-full px-3 py-2 rounded-lg text-sm bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
                  >
                    {BUSINESS_INDUSTRIES.map((ind) => (
                      <option key={ind} value={ind}>{ind}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="biz-cap" className="block text-xs font-semibold mb-1">Seed Capital ($)</label>
                  <input
                    id="biz-cap"
                    type="number"
                    min={10000}
                    step={5000}
                    value={bizCapital}
                    onChange={(e) => setBizCapital(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg text-sm font-mono-tabular bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
                  />
                </div>
              </div>

              <button
                type="button"
                disabled={state.age < 18 || state.finance.cash < bizCapital || bizCapital < 10000}
                onClick={() => onFoundBusiness(bizName, bizIndustry, bizCapital)}
                className="px-5 py-3 rounded-xl text-sm font-semibold bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] disabled:opacity-40 cursor-pointer"
              >
                Incorporate Company (${bizCapital.toLocaleString()})
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="text-xs text-[var(--text-muted)]">{state.business.industry} · {state.business.fundingStage}</div>
                  <h3 className="text-lg font-bold">{state.business.name}</h3>
                </div>
                <div className="text-right">
                  <div className="text-xs text-[var(--text-muted)]">Valuation</div>
                  <div className="text-lg font-bold font-mono-tabular">${state.business.valuation.toLocaleString()}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-[var(--bg-subtle)] p-3.5 rounded-xl">
                <div>
                  <div className="text-[var(--text-muted)]">Your Equity</div>
                  <div className="font-mono-tabular font-bold text-sm">{state.business.equityOwned}%</div>
                </div>
                <div>
                  <div className="text-[var(--text-muted)]">Annual Rev</div>
                  <div className="font-mono-tabular font-bold text-sm">${state.business.annualRevenue.toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-[var(--text-muted)]">Employees</div>
                  <div className="font-mono-tabular font-bold text-sm">{state.business.employees}</div>
                </div>
                <div>
                  <div className="text-[var(--text-muted)]">Cash Reserve</div>
                  <div className="font-mono-tabular font-bold text-sm">${state.business.cashReserve.toLocaleString()}</div>
                </div>
              </div>

              {state.business.fundingStage !== 'Public (IPO)' && (
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => onBusinessRound('vc_round')}
                    className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] cursor-pointer"
                  >
                    Pitch Venture Round (-15% Equity)
                  </button>
                  <button
                    type="button"
                    disabled={state.business.valuation < 250000}
                    onClick={() => onBusinessRound('ipo')}
                    className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] disabled:opacity-40 cursor-pointer"
                  >
                    Take Public (IPO)
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {subTab === 'skills' && (
        <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-4 sm:p-5 space-y-4">
          <div>
            <h3 className="text-base font-bold">Special Skills (0–100)</h3>
            <p className="text-xs text-[var(--text-muted)]">Train instruments, sports, coding, acting, or combat skills.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {SKILL_DEFINITIONS.map((sk) => {
              const level = state.skills[sk.id];
              return (
                <div key={sk.id} className="p-3.5 rounded-xl border border-[var(--border-hairline)] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold">{sk.name}</div>
                      <div className="text-[11px] text-[var(--text-muted)]">{sk.category} · {sk.unlocksHint}</div>
                    </div>
                    <span className="font-mono-tabular font-bold text-sm">{level}/100</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                    <div className="h-full bg-[var(--accent-primary)] rounded-full" style={{ width: `${level}%` }} />
                  </div>
                  <button
                    type="button"
                    onClick={() => onTrainSkill(sk.id)}
                    className="w-full min-h-[36px] rounded-lg text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
                  >
                    Practice {sk.name} {state.age >= 18 ? '($120–$250)' : '(Free)'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {interviewJob && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-5 space-y-4 shadow-2xl">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                Job Interview · {interviewJob.employer}
              </div>
              <h3 className="text-base font-extrabold mt-0.5">{interviewJob.title}</h3>
              <p className="text-xs text-[var(--text-secondary)] mt-2">
                &ldquo;Why should we hire you for the {interviewJob.title} role, and how do you handle pressure?&rdquo;
              </p>
            </div>

            {interviewFeedback ? (
              <div className="space-y-3">
                <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">{interviewFeedback}</p>
                <button
                  type="button"
                  onClick={() => setInterviewJob(null)}
                  className="w-full py-2.5 rounded-xl text-xs font-bold bg-[var(--bg-subtle)] cursor-pointer"
                >
                  Close
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    const id = interviewJob.id;
                    setInterviewJob(null);
                    onApplyJob(id);
                  }}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-primary-fg)] text-xs font-semibold cursor-pointer"
                >
                  &ldquo;I stay calm under pressure, deliver measurable results, and elevate the whole team.&rdquo;
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (state.stats.charisma >= 45 || Math.random() > 0.45) {
                      const id = interviewJob.id;
                      setInterviewJob(null);
                      onApplyJob(id);
                    } else {
                      setInterviewFeedback('The hiring manager felt your answer lacked confidence and passed on your application.');
                    }
                  }}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-primary-fg)] text-xs font-semibold cursor-pointer"
                >
                  &ldquo;I mostly just need a steady paycheck, though I learn fast.&rdquo;
                </button>
                <button
                  type="button"
                  onClick={() => setInterviewFeedback('You told the interviewer you hate mornings and walked out. Application rejected.')}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] hover:bg-rose-600 hover:text-white text-xs font-semibold cursor-pointer"
                >
                  &ldquo;Honestly, I hate mornings and won&apos;t work weekends.&rdquo;
                </button>
                <button
                  type="button"
                  onClick={() => setInterviewJob(null)}
                  className="w-full py-2 rounded-xl text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
