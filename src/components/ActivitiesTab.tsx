import React, { useState } from 'react';
import { Globe, HeartPulse, ShieldAlert, ShoppingBag, Smartphone, Sparkles, Ticket, Trophy } from 'lucide-react';
import { ActivityId } from '../engine/simulation';
import { COUNTRIES, HOBBY_OPTIONS } from '../engine/worldData';
import { CustomModStorylet, GameState, MiniGameType } from '../types/game';

interface ActivitiesTabProps {
  state: GameState;
  customMods: CustomModStorylet[];
  onActivity: (activityId: ActivityId, extraParam?: string) => void;
  onTriggerMiniGame: (type: MiniGameType) => void;
  onOpenWorldNews: () => void;
  onSaveMod: (mod: CustomModStorylet) => void;
}

export const ActivitiesTab: React.FC<ActivitiesTabProps> = ({
  state,
  customMods,
  onActivity,
  onTriggerMiniGame,
  onOpenWorldNews,
  onSaveMod,
}) => {
  const [emigrateCode, setEmigrateCode] = useState(COUNTRIES[0].code);
  const [selectedHobby, setSelectedHobby] = useState(state.hobby?.name ?? HOBBY_OPTIONS[0]);
  const [surgeryType, setSurgeryType] = useState('Rhinoplasty');
  const [socialPlatform, setSocialPlatform] = useState<'BitTok' | 'InstaLife' | 'YouStream'>(
    state.socialMedia?.platform ?? 'BitTok'
  );
  const [showModStudio, setShowModStudio] = useState(false);

  const [modTitle, setModTitle] = useState('Midnight Startup Pitch');
  const [modBody, setModBody] = useState('A mysterious angel investor offers you a briefcase of seed equity at a quiet diner.');
  const [modChoiceA, setModChoiceA] = useState('Sign the term sheet');
  const [modChoiceB, setModChoiceB] = useState('Walk away cautiously');

  const illnesses = state.illnesses ?? [];
  const addictions = state.addictions ?? [];
  const licenses = state.licenses ?? { driver: false, boating: false, pilot: false };
  const social = state.socialMedia;
  const gymUsed = (state.yearlyActivityCooldowns ?? []).includes('gym');
  const dietUsed = (state.yearlyActivityCooldowns ?? []).includes('diet');

  const handleAddMod = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modTitle.trim() || !modBody.trim()) return;
    onSaveMod({
      id: `${Date.now()}`,
      title: modTitle.trim(),
      body: modBody.trim(),
      minAge: 18,
      maxAge: 90,
      choiceALabel: modChoiceA.trim() || 'Accept',
      choiceAResult: 'The angel deal paid off handsomely!',
      choiceACash: 25000,
      choiceASmarts: 4,
      choiceBLabel: modChoiceB.trim() || 'Decline',
      choiceBResult: 'You stayed independent and slept peacefully.',
      choiceBHappiness: 6,
    });
    setShowModStudio(false);
  };

  return (
    <div className="space-y-4">
      {/* Prison Yard when incarcerated */}
      {state.prisonYearsLeft > 0 && (
        <div className="bg-[var(--bg-surface)] border border-rose-500/40 rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-rose-600 dark:text-rose-400">
                Prison Yard · {state.prisonSecurity} Security
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                {state.prisonYearsLeft} years left
                {state.prisonGang ? ` · Gang: ${state.prisonGang}` : ''}
                {typeof state.prisonNotoriety === 'number' ? ` · Notoriety: ${state.prisonNotoriety}%` : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onTriggerMiniGame('prison_escape')}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 cursor-pointer whitespace-nowrap"
            >
              Attempt Escape
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button type="button" onClick={() => onActivity('prison_workout')} className="p-2.5 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] cursor-pointer">
              <div className="text-xs font-bold">Yard Workout</div>
              <div className="text-[11px] text-[var(--text-muted)]">+Health &amp; Respect</div>
            </button>
            <button type="button" disabled={Boolean(state.prisonGang)} onClick={() => onActivity('prison_gang')} className="p-2.5 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-45 cursor-pointer">
              <div className="text-xs font-bold">{state.prisonGang ? state.prisonGang : 'Join a Gang'}</div>
              <div className="text-[11px] text-[var(--text-muted)]">Protection · Risk</div>
            </button>
            <button type="button" onClick={() => onActivity('prison_riot')} className="p-2.5 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] cursor-pointer">
              <div className="text-xs font-bold">Start Riot</div>
              <div className="text-[11px] text-[var(--text-muted)]">High stakes</div>
            </button>
            <button type="button" disabled={state.finance.cash < 2500} onClick={() => onActivity('prison_appeal')} className="p-2.5 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-45 cursor-pointer">
              <div className="text-xs font-bold">File Appeal</div>
              <div className="text-[11px] text-[var(--text-muted)]">$2,500 · Lawyer</div>
            </button>
          </div>
        </div>
      )}

      {/* Active Addictions Alert */}
      {addictions.length > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/40 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">Active Addiction</div>
            <div className="text-sm font-bold">{addictions.join(' · ')}</div>
            <div className="text-xs text-[var(--text-secondary)]">Check into Rehab to recover before it harms your health.</div>
          </div>
          <button
            type="button"
            disabled={state.finance.cash < 1200}
            onClick={() => onActivity('rehab')}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-600 text-white hover:bg-amber-700 disabled:opacity-45 cursor-pointer"
          >
            Go to Rehab ($1,200)
          </button>
        </div>
      )}

      {/* Active Illness Alert */}
      {illnesses.length > 0 && (
        <div className="bg-rose-500/10 border border-rose-500/40 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">Active Diagnosis</div>
            <div className="text-sm font-bold">{illnesses.join(' · ')}</div>
            <div className="text-xs text-[var(--text-secondary)]">Visit the Doctor to get treated before health drops further.</div>
          </div>
          <button
            type="button"
            onClick={() => onActivity('doctor')}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 cursor-pointer"
          >
            Visit Doctor ({state.finance.insuranceHealth || state.country.healthcarePublic ? '$40' : '$450'})
          </button>
        </div>
      )}

      {/* Mind, Body & Doctor */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2">
          <HeartPulse className="w-4 h-4 text-[var(--accent-primary)]" />
          <h3 className="text-base font-bold">Doctor, Mind &amp; Body</h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          <button type="button" onClick={() => onActivity('doctor')} className="p-3 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] cursor-pointer">
            <div className="text-sm font-bold">Doctor</div>
            <div className="text-xs text-[var(--text-muted)]">{state.finance.insuranceHealth || state.country.healthcarePublic ? '$40 Copay' : '$450 Visit'}</div>
          </button>
          <button type="button" disabled={state.age < 10} onClick={() => onActivity('gym')} className="p-3 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-60 disabled:bg-[var(--bg-subtle)]/50 cursor-pointer">
            <div className="text-sm font-bold">Gym</div>
            <div className="text-xs text-[var(--text-muted)]">{state.age < 10 ? 'Age 10+ required' : gymUsed ? 'Done this year' : 'Work out · Free'}</div>
          </button>
          <button type="button" disabled={state.age < 12 || state.finance.cash < 150} onClick={() => onActivity('diet')} className="p-3 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-60 disabled:bg-[var(--bg-subtle)]/50 cursor-pointer">
            <div className="text-sm font-bold">Diet Plan</div>
            <div className="text-xs text-[var(--text-muted)]">{state.age < 12 ? 'Age 12+' : dietUsed ? 'Active this year' : '$150 · Health'}</div>
          </button>
          <button type="button" onClick={() => onActivity('meditate')} className="p-3 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] cursor-pointer">
            <div className="text-sm font-bold">Meditate</div>
            <div className="text-xs text-[var(--text-muted)]">Calm mind · Free</div>
          </button>
          <button type="button" disabled={state.age < 5} onClick={() => onActivity('library')} className="p-3 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-60 disabled:bg-[var(--bg-subtle)]/50 cursor-pointer">
            <div className="text-sm font-bold">Library</div>
            <div className="text-xs text-[var(--text-muted)]">{state.age < 5 ? 'Age 5+ required' : 'Read books · Free'}</div>
          </button>
          <button type="button" disabled={state.finance.cash < 180 || state.age < 12} onClick={() => onActivity('therapy')} className="p-3 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-60 disabled:bg-[var(--bg-subtle)]/50 cursor-pointer">
            <div className="text-sm font-bold">Psychiatrist</div>
            <div className="text-xs text-[var(--text-muted)]">{state.age < 12 ? 'Age 12+' : 'Therapy · $180'}</div>
          </button>
          <div className="col-span-2 sm:col-span-3 flex gap-2">
            <select
              value={surgeryType}
              onChange={(e) => setSurgeryType(e.target.value)}
              aria-label="Plastic surgery procedure"
              className="px-3 py-2 rounded-xl text-xs bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
            >
              <option value="Rhinoplasty">Rhinoplasty</option>
              <option value="Liposuction">Liposuction</option>
              <option value="Facelift">Facelift</option>
              <option value="Botox">Botox</option>
            </select>
            <button
              type="button"
              disabled={state.finance.cash < 7500 || state.age < 18}
              onClick={() => onActivity('plastic_surgery', surgeryType)}
              className="flex-1 p-3 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-60 disabled:bg-[var(--bg-subtle)]/50 cursor-pointer"
            >
              <div className="text-sm font-bold">Plastic Surgery ({surgeryType})</div>
              <div className="text-xs text-[var(--text-muted)]">Age 18+ · $7,500 · Boosts Looks</div>
            </button>
          </div>
        </div>
      </div>

      {/* Licenses & Certifications */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-[var(--accent-primary)]" />
          <h3 className="text-base font-bold">Licenses</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            type="button"
            disabled={state.age < 16 || licenses.driver || state.finance.cash < 100}
            onClick={() => onActivity('dmv_test')}
            className="p-3 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-60 cursor-pointer"
          >
            <div className="text-sm font-bold">{licenses.driver ? "Driver's License ✓" : "Driver's License"}</div>
            <div className="text-xs text-[var(--text-muted)]">{licenses.driver ? 'Licensed' : 'Age 16+ · $100 · DMV Quiz'}</div>
          </button>
          <button
            type="button"
            disabled={state.age < 18 || licenses.boating || state.finance.cash < 350}
            onClick={() => onActivity('boating_license')}
            className="p-3 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-60 cursor-pointer"
          >
            <div className="text-sm font-bold">{licenses.boating ? 'Boating License ✓' : 'Boating License'}</div>
            <div className="text-[11px] text-[var(--text-muted)]">{licenses.boating ? 'Licensed' : 'Age 18+ · $350'}</div>
          </button>
          <button
            type="button"
            disabled={state.age < 21 || licenses.pilot || state.finance.cash < 4500}
            onClick={() => onActivity('pilots_license')}
            className="p-3 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-60 cursor-pointer"
          >
            <div className="text-sm font-bold">{licenses.pilot ? "Pilot's License ✓" : "Pilot's License"}</div>
            <div className="text-[11px] text-[var(--text-muted)]">{licenses.pilot ? 'Licensed' : 'Age 21+ · $4,500 · 45+ Smarts'}</div>
          </button>
        </div>
      </div>

      {/* Leisure, Hobby & Shopping */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-[var(--accent-primary)]" />
            <h3 className="text-base font-bold">Leisure, Hobby &amp; Shopping</h3>
          </div>
          {state.hobby && (
            <span className="text-xs font-mono-tabular font-semibold text-[var(--accent-primary)]">
              {state.hobby.name} · Skill {state.hobby.skill}%
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          <button type="button" disabled={state.age < 18 || state.finance.cash < 2800} onClick={() => onActivity('vacation')} className="p-3 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-50 cursor-pointer">
            <div className="text-sm font-bold">Vacation</div>
            <div className="text-xs text-[var(--text-muted)]">$2,800 · Big Mood Boost</div>
          </button>
          <button type="button" disabled={state.age < 8 || state.finance.cash < 22} onClick={() => onActivity('movie')} className="p-3 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-50 cursor-pointer">
            <div className="text-sm font-bold">Movie Theater</div>
            <div className="text-xs text-[var(--text-muted)]">$22 · +Happiness</div>
          </button>
          <button type="button" disabled={state.age < 16 || state.finance.cash < 40} onClick={() => onActivity('party')} className="p-3 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-50 cursor-pointer">
            <div className="text-sm font-bold">House Party</div>
            <div className="text-xs text-[var(--text-muted)]">$40 · +Charisma</div>
          </button>
          <button type="button" disabled={state.age < 10} onClick={() => onActivity('volunteer')} className="p-3 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-50 cursor-pointer">
            <div className="text-sm font-bold">Volunteer</div>
            <div className="text-xs text-[var(--text-muted)]">Free · Community Service</div>
          </button>
          <button type="button" disabled={state.age < 14 || state.finance.cash < 65} onClick={() => onActivity('buy_food')} className="p-3 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-50 cursor-pointer">
            <div className="text-sm font-bold">Buy Fresh Food</div>
            <div className="text-xs text-[var(--text-muted)]">$65 · +Health &amp; Mood</div>
          </button>
          <button type="button" disabled={state.age < 12 || state.finance.cash < 180} onClick={() => onActivity('buy_gift')} className="p-3 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-50 cursor-pointer">
            <div className="text-sm font-bold">Send Keepsake Gift</div>
            <div className="text-xs text-[var(--text-muted)]">$180 · Boosts Relations</div>
          </button>
        </div>

        <div className="flex gap-2 pt-1">
          <select
            value={selectedHobby}
            onChange={(e) => setSelectedHobby(e.target.value)}
            aria-label="Pick personal hobby"
            className="flex-1 px-3 py-2 rounded-xl text-xs bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
          >
            {HOBBY_OPTIONS.map((h) => (
              <option key={h} value={h}>{h}</option>
            ))}
          </select>
          <button
            type="button"
            disabled={state.age < 8}
            onClick={() => onActivity('choose_hobby', selectedHobby)}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-primary-fg)] disabled:opacity-45 cursor-pointer whitespace-nowrap"
          >
            {state.hobby?.name === selectedHobby ? 'Practice Hobby' : 'Start Hobby'}
          </button>
        </div>
      </div>

      {/* Lottery, Casino & Social Media */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Ticket className="w-4 h-4 text-amber-500" />
            <h3 className="text-base font-bold">Lottery &amp; Casino</h3>
          </div>
          <div className="grid grid-cols-1 gap-2">
            <button
              type="button"
              disabled={state.age < 18 || state.finance.cash < 5}
              onClick={() => onActivity('lottery')}
              className="p-3 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-50 cursor-pointer flex items-center justify-between"
            >
              <div>
                <div className="text-sm font-bold">Lottery Ticket</div>
                <div className="text-xs text-[var(--text-muted)]">{state.age < 18 ? 'Age 18+ required' : 'Multi-million jackpot chance'}</div>
              </div>
              <span className="text-xs font-mono-tabular font-bold">$5</span>
            </button>
            <button
              type="button"
              disabled={state.finance.cash < 250 || state.age < 18}
              onClick={() => onActivity('gamble_blackjack')}
              className="p-3 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-50 cursor-pointer flex items-center justify-between"
            >
              <div>
                <div className="text-sm font-bold">Casino Blackjack</div>
                <div className="text-xs text-[var(--text-muted)]">{state.age < 18 ? 'Age 18+ required' : 'Interactive Hit/Stand · $250'}</div>
              </div>
              <span className="text-xs font-mono-tabular font-bold">$250</span>
            </button>
            <button
              type="button"
              disabled={state.finance.cash < 500 || state.age < 18}
              onClick={() => onActivity('horse_racing')}
              className="p-3 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-50 cursor-pointer flex items-center justify-between"
            >
              <div>
                <div className="text-sm font-bold">Horse Racing</div>
                <div className="text-xs text-[var(--text-muted)]">{state.age < 18 ? 'Age 18+ required' : 'Pick a horse · Pays 4x'}</div>
              </div>
              <span className="text-xs font-mono-tabular font-bold">$500</span>
            </button>
          </div>
        </div>

        <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-[var(--accent-primary)]" />
              <h3 className="text-base font-bold">Social Media</h3>
            </div>
            {social?.active && (
              <span className="text-xs font-mono-tabular font-bold text-[var(--accent-primary)]">
                {social.followers.toLocaleString()} followers
              </span>
            )}
          </div>
          <div className="flex gap-2">
            <select
              value={socialPlatform}
              onChange={(e) => setSocialPlatform(e.target.value as typeof socialPlatform)}
              aria-label="Social media platform"
              className="flex-1 px-3 py-2 rounded-xl text-xs bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
            >
              <option value="BitTok">BitTok</option>
              <option value="InstaLife">InstaLife</option>
              <option value="YouStream">YouStream</option>
            </select>
            <button
              type="button"
              disabled={state.age < 13}
              onClick={() => onActivity('social_media', socialPlatform)}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] disabled:opacity-45 cursor-pointer whitespace-nowrap"
            >
              {state.age < 13 ? 'Age 13+' : social?.active ? 'Post Content' : 'Sign Up & Post'}
            </button>
          </div>
          <p className="text-[11px] text-[var(--text-muted)]">
            {social?.monetized
              ? 'Monetized creator account — viral posts earn ad & sponsor payouts!'
              : 'Reach 10,000 followers to unlock creator sponsorships.'}
          </p>
        </div>
      </div>

      {/* Crime, Risk & Emigration */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-500" />
              <h3 className="text-base font-bold">Risk &amp; Crime</h3>
            </div>
            {state.criminalRecord && (
              <span className="text-[11px] font-bold text-rose-600 dark:text-rose-400">Record On File</span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={state.prisonYearsLeft > 0 || state.age < 12}
              onClick={() => onActivity('pickpocket')}
              className="p-2.5 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-40 cursor-pointer"
            >
              <div className="text-sm font-bold">Pickpocket</div>
              <div className="text-xs text-[var(--text-muted)]">Quick cash · Risk</div>
            </button>
            <button
              type="button"
              disabled={state.prisonYearsLeft > 0 || state.age < 12}
              onClick={() => onActivity('steal')}
              className="p-2.5 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-40 cursor-pointer"
            >
              <div className="text-sm font-bold">Steal Goods</div>
              <div className="text-xs text-[var(--text-muted)]">Shoplift · Jail risk</div>
            </button>
            <button
              type="button"
              disabled={state.prisonYearsLeft > 0 || state.age < 14}
              onClick={() => onActivity('fight')}
              className="p-2.5 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-40 cursor-pointer"
            >
              <div className="text-sm font-bold">Start a Fight</div>
              <div className="text-xs text-[var(--text-muted)]">Age 14+ · Injury risk</div>
            </button>
            <button
              type="button"
              disabled={state.prisonYearsLeft > 0 || state.age < 16}
              onClick={() => onActivity('drive_reckless')}
              className="p-2.5 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-40 cursor-pointer"
            >
              <div className="text-sm font-bold">Drive Recklessly</div>
              <div className="text-xs text-[var(--text-muted)]">Age 16+ · Fines/Jail</div>
            </button>
            <button
              type="button"
              disabled={state.prisonYearsLeft > 0 || state.age < 18 || state.finance.cash < 45}
              onClick={() => onActivity('drink')}
              className="p-2.5 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-40 cursor-pointer"
            >
              <div className="text-sm font-bold">Drink Alcohol</div>
              <div className="text-xs text-[var(--text-muted)]">$45 · Age 18+</div>
            </button>
            <button
              type="button"
              disabled={state.prisonYearsLeft > 0 || state.age < 15}
              onClick={() => onActivity('burglary')}
              className="p-2.5 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-40 cursor-pointer"
            >
              <div className="text-sm font-bold">House Burglary</div>
              <div className="text-xs text-[var(--text-muted)]">Lockpicking · High loot</div>
            </button>
            <button
              type="button"
              disabled={state.prisonYearsLeft > 0 || state.age < 18}
              onClick={() => onActivity('bank_robbery')}
              className="p-2.5 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-40 cursor-pointer"
            >
              <div className="text-sm font-bold">Rob a Bank</div>
              <div className="text-xs text-[var(--text-muted)]">High-stakes heist</div>
            </button>
          </div>
        </div>

        <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-[var(--accent-primary)]" />
            <h3 className="text-base font-bold">Emigrate &amp; Charity</h3>
          </div>
          <div className="flex gap-2">
            <select
              value={emigrateCode}
              onChange={(e) => setEmigrateCode(e.target.value)}
              aria-label="Destination country"
              className="flex-1 px-3 py-2 rounded-xl text-xs bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
            >
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.flag} {c.name} ({Math.round(c.taxRateIncome * 100)}% tax)
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={state.finance.cash < 4000 || state.age < 18}
              onClick={() => onActivity('emigrate', emigrateCode)}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] disabled:opacity-40 cursor-pointer whitespace-nowrap"
            >
              Emigrate ($4k)
            </button>
          </div>
          {state.criminalRecord && (
            <p className="text-[11px] text-rose-600 dark:text-rose-400">
              Criminal record blocks most foreign visas, pet adoptions, and background-checked jobs.
            </p>
          )}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={state.finance.cash < 5000 || state.age < 18}
              onClick={() => onActivity('charity')}
              className="py-2 rounded-xl text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] disabled:opacity-45 cursor-pointer"
            >
              Donate to Charity ($5k)
            </button>
            <button
              type="button"
              onClick={onOpenWorldNews}
              className="py-2 rounded-xl text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] cursor-pointer"
            >
              World Economy
            </button>
          </div>
        </div>
      </div>

      {/* Special Empires & Mod Studio (Cleanly Collapsible) */}
      <details className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-4 sm:p-5">
        <summary className="cursor-pointer flex items-center justify-between gap-2 text-sm font-bold">
          <span className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--accent-primary)]" />
            Special Expansion Packs &amp; Custom Scenarios
          </span>
          <span className="text-xs font-normal text-[var(--text-muted)]">Tap to expand</span>
        </summary>

        <div className="pt-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            <button
              type="button"
              disabled={Boolean(state.empires.cultName) || state.finance.cash < 15000 || state.age < 18}
              onClick={() => onActivity('found_cult')}
              className="p-3 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-55 cursor-pointer"
            >
              <div className="text-sm font-bold">{state.empires.cultName ? state.empires.cultName : 'Found a Cult ($15k)'}</div>
              <div className="text-xs text-[var(--text-muted)]">{state.empires.cultName ? `${state.empires.cultFollowers} followers` : 'Age 18+ · Commune'}</div>
            </button>

            <button
              type="button"
              disabled={Boolean(state.empires.spyAgencyName) || state.finance.cash < 50000 || state.age < 18}
              onClick={() => onActivity('found_spy')}
              className="p-3 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-55 cursor-pointer"
            >
              <div className="text-sm font-bold">{state.empires.spyAgencyName ? state.empires.spyAgencyName : 'Spy Agency ($50k)'}</div>
              <div className="text-xs text-[var(--text-muted)]">{state.empires.spyAgencyName ? `${state.empires.spyOperatives} operatives` : 'Age 18+ · Espionage'}</div>
            </button>

            <button
              type="button"
              disabled={Boolean(state.empires.zooName) || state.finance.cash < 120000 || state.age < 18}
              onClick={() => onActivity('found_zoo')}
              className="p-3 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-55 cursor-pointer"
            >
              <div className="text-sm font-bold">{state.empires.zooName ? state.empires.zooName : 'Open a Zoo ($120k)'}</div>
              <div className="text-xs text-[var(--text-muted)]">{state.empires.zooName ? `${state.empires.zooAnimals} animals` : 'Age 18+ · Wildlife'}</div>
            </button>

            <button
              type="button"
              disabled={Boolean(state.empires.casinoName) || state.finance.cash < 350000 || state.age < 21}
              onClick={() => onActivity('found_casino')}
              className="p-3 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-55 cursor-pointer"
            >
              <div className="text-sm font-bold">{state.empires.casinoName ? state.empires.casinoName : 'Own a Casino ($350k)'}</div>
              <div className="text-xs text-[var(--text-muted)]">{state.empires.casinoName ? `Edge ${state.empires.casinoHouseEdge}%` : 'Age 21+'}</div>
            </button>

            <button
              type="button"
              disabled={state.age < 18}
              onClick={() => onActivity('race_day')}
              className="p-3 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-55 cursor-pointer"
            >
              <div className="text-sm font-bold">Pro Racing</div>
              <div className="text-xs text-[var(--text-muted)]">{state.age < 18 ? 'Age 18+' : `Rank ${state.empires.racingLeagueRank}`}</div>
            </button>

            <button
              type="button"
              disabled={state.age < 16}
              onClick={() => onActivity('off_grid')}
              className="p-3 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-55 cursor-pointer"
            >
              <div className="text-sm font-bold">Off-Grid Homestead</div>
              <div className="text-xs text-[var(--text-muted)]">{state.age < 16 ? 'Age 16+' : `Level ${state.empires.offGridLevel}`}</div>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-hairline)]">
            <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <Trophy className="w-3.5 h-3.5 text-amber-500" />
              <span>Ribbons ({state.achievements.length}): {state.achievements.length > 0 ? state.achievements.join(' · ') : 'None yet'}</span>
            </div>
            <button
              type="button"
              onClick={() => setShowModStudio((v) => !v)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] cursor-pointer"
            >
              {showModStudio ? 'Close Editor' : `Custom Events (${customMods.length})`}
            </button>
          </div>

          {showModStudio && (
            <form onSubmit={handleAddMod} className="p-4 rounded-xl bg-[var(--bg-subtle)] space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="mod-title" className="block text-xs font-semibold mb-1">Scenario Title</label>
                  <input id="mod-title" type="text" value={modTitle} onChange={(e) => setModTitle(e.target.value)} className="w-full px-3 py-2 rounded-lg text-xs bg-[var(--bg-surface)] border border-[var(--border-hairline)]" />
                </div>
                <div>
                  <label htmlFor="mod-choice-a" className="block text-xs font-semibold mb-1">Choice A (+$25k)</label>
                  <input id="mod-choice-a" type="text" value={modChoiceA} onChange={(e) => setModChoiceA(e.target.value)} className="w-full px-3 py-2 rounded-lg text-xs bg-[var(--bg-surface)] border border-[var(--border-hairline)]" />
                </div>
              </div>
              <div>
                <label htmlFor="mod-body" className="block text-xs font-semibold mb-1">Event Text</label>
                <textarea id="mod-body" rows={2} value={modBody} onChange={(e) => setModBody(e.target.value)} className="w-full px-3 py-2 rounded-lg text-xs bg-[var(--bg-surface)] border border-[var(--border-hairline)]" />
              </div>
              <div>
                <label htmlFor="mod-choice-b" className="block text-xs font-semibold mb-1">Choice B (+6 Happiness)</label>
                <input id="mod-choice-b" type="text" value={modChoiceB} onChange={(e) => setModChoiceB(e.target.value)} className="w-full px-3 py-2 rounded-lg text-xs bg-[var(--bg-surface)] border border-[var(--border-hairline)]" />
              </div>
              <button type="submit" className="px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] cursor-pointer">
                Add Custom Scenario
              </button>
            </form>
          )}
        </div>
      </details>
    </div>
  );
};
