import React, { useEffect, useState } from 'react';
import {
  AESTHETIC_OPTIONS,
  EXCLUSION_PRESETS,
  OUTFIT_GOAL_OPTIONS,
} from '../data/mockData';
import { useWhering } from '../services/wheringStore';
import type {
  AvatarConfig,
  ExclusionDimension,
  ExclusionTag,
  PersonaCategory,
} from '../types/whering';
import { normalizeExclusionKey, PERSONA_CATEGORIES } from '../utils/preferences';
import { AvatarBuilder } from './AvatarBuilder';
import { CheckIcon, CloseIcon } from './Icons';

interface OnboardingModalProps {
  isOpen: boolean;
  isEditingExisting: boolean;
  onClose: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  isEditingExisting,
  onClose,
}) => {
  const { state, updateCurrentUser } = useWhering();
  const { currentUser } = state;

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [handle, setHandle] = useState(currentUser.handle);
  const [bio, setBio] = useState(currentUser.bio);
  const [persona, setPersona] = useState<PersonaCategory>(currentUser.persona);
  const [fitHeight, setFitHeight] = useState(currentUser.fitProfile?.height ?? `5'9"`);
  const [fitBuild, setFitBuild] = useState(currentUser.fitProfile?.buildType ?? 'Relaxed Fit');
  const [allowDms, setAllowDms] = useState<boolean>(currentUser.allowDms);
  const [avatar, setAvatar] = useState<AvatarConfig>(currentUser.avatar);

  const [goals, setGoals] = useState<string[]>(currentUser.preferences.goals);
  const [aesthetics, setAesthetics] = useState<string[]>(currentUser.preferences.aesthetics);
  const [isExploring, setIsExploring] = useState<boolean>(
    currentUser.preferences.isCurrentlyExploring
  );
  const [exclusions, setExclusions] = useState<ExclusionTag[]>(
    currentUser.preferences.exclusions
  );
  const [mutedKeywords, setMutedKeywords] = useState<string[]>(
    currentUser.preferences.mutedKeywords ?? []
  );
  const [mutedKeywordInput, setMutedKeywordInput] = useState('');
  const [customDimension, setCustomDimension] = useState<ExclusionDimension>('fit');
  const [customExclusionInput, setCustomExclusionInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleSelection = (item: string, list: string[], setter: (next: string[]) => void) => {
    if (list.includes(item)) {
      setter(list.filter((entry) => entry !== item));
    } else {
      setter([...list, item]);
    }
  };

  const togglePresetExclusion = (dimension: ExclusionDimension, label: string) => {
    const key = normalizeExclusionKey(label);
    const exists = exclusions.some((rule) => rule.normalizedKey === key);
    if (exists) {
      setExclusions(exclusions.filter((rule) => rule.normalizedKey !== key));
    } else {
      setExclusions([
        ...exclusions,
        {
          id: `ex-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          dimension,
          label,
          normalizedKey: key,
        },
      ]);
    }
  };

  const handleAddCustomExclusion = () => {
    const raw = customExclusionInput.trim();
    if (!raw) return;
    const formattedLabel = /^no\s+/i.test(raw) ? raw : `No ${raw}`;
    const key = normalizeExclusionKey(formattedLabel);
    if (exclusions.some((rule) => rule.normalizedKey === key)) {
      setCustomExclusionInput('');
      return;
    }
    setExclusions([
      ...exclusions,
      {
        id: `ex-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        dimension: customDimension,
        label: formattedLabel,
        normalizedKey: key,
      },
    ]);
    setCustomExclusionInput('');
  };

  const handleAddMutedKeyword = () => {
    const clean = mutedKeywordInput.trim().toLowerCase();
    if (!clean || mutedKeywords.includes(clean)) {
      setMutedKeywordInput('');
      return;
    }
    setMutedKeywords([...mutedKeywords, clean]);
    setMutedKeywordInput('');
  };

  const handleGoToStep2 = () => {
    if (!handle.trim().replace(/^u\//i, '').replace(/^@/, '')) {
      setErrorMsg('Enter an anonymous username (e.g. u/urban_drifter) to continue.');
      return;
    }
    setErrorMsg(null);
    setStep(2);
  };

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    if (!handle.trim().replace(/^u\//i, '').replace(/^@/, '')) {
      setStep(1);
      setErrorMsg('Anonymous handle is required.');
      return;
    }

    updateCurrentUser({
      handle,
      bio,
      persona,
      fitProfile:
        fitHeight.trim() || fitBuild.trim()
          ? {
              height: fitHeight.trim() || `5'9"`,
              buildType: fitBuild.trim() || 'Relaxed Fit',
            }
          : undefined,
      allowDms,
      avatar,
      markOnboarded: true,
      preferences: {
        ...currentUser.preferences,
        goals,
        aesthetics,
        isCurrentlyExploring: isExploring,
        exclusions,
        mutedKeywords,
        exclusionsPaused: false,
      },
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-scrim p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-modal-title"
    >
      <div className="w-full max-w-2xl max-h-[92dvh] overflow-y-auto rounded-t-2xl sm:rounded-xl border border-line-strong bg-card text-ink">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-card px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-accent-ink">
              {isEditingExisting ? `Settings · Step ${step} of 3` : `Anonymous Setup · Step ${step} of 3`}
            </p>
            <h2 id="onboarding-modal-title" className="font-display text-xl font-bold text-ink">
              {step === 1
                ? 'Anonymous Handle & Privacy'
                : step === 2
                  ? 'Custom Avatar Builder'
                  : 'Style Taste & Exclusion Rules'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile setup"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-surface text-ink hover:border-line-strong"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Step Switcher for Editing */}
        <div className="flex border-b border-line px-5 pt-2 gap-2 bg-card">
          {[
            { num: 1 as const, label: '1. Handle & DMs' },
            { num: 2 as const, label: '2. Avatar' },
            { num: 3 as const, label: '3. Taste & Exclusions' },
          ].map((tab) => (
            <button
              key={tab.num}
              type="button"
              onClick={() => setStep(tab.num)}
              className={`min-h-10 border-b-2 px-3 py-2 text-xs font-bold transition-colors ${
                step === tab.num
                  ? 'border-accent-border text-accent-ink'
                  : 'border-transparent text-ink-muted hover:text-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSave} className="p-5 sm:p-6 space-y-6">
          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg border border-terracotta-border bg-terracotta-tint px-4 py-3 text-sm font-medium text-terracotta-ink"
            >
              {errorMsg}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <div className="rounded-lg border border-line bg-surface p-3.5 text-xs text-ink-muted">
                100% Anonymous: No real name or face photo required. Your `u/` username and custom
                avatar represent you across the community.
              </div>

              <div>
                <label
                  htmlFor="whering-handle"
                  className="block text-sm font-semibold text-ink mb-1.5"
                >
                  Anonymous username
                </label>
                <input
                  id="whering-handle"
                  type="text"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  placeholder="u/urban_drifter"
                  className="w-full min-h-11 rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent-border"
                />
              </div>

              <div>
                <label
                  htmlFor="whering-bio"
                  className="block text-sm font-semibold text-ink mb-1.5"
                >
                  Short bio
                </label>
                <textarea
                  id="whering-bio"
                  rows={2}
                  maxLength={140}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Share what fits you rotate or what proportions you are testing..."
                  className="w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent-border"
                />
                <p className="mt-1 text-xs text-ink-muted tabular-nums">{bio.length}/140</p>
              </div>

              <div>
                <span className="block text-sm font-semibold text-ink mb-2">
                  Fit Twin Reference (Optional)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={fitHeight}
                    onChange={(e) => setFitHeight(e.target.value)}
                    placeholder={`Height (e.g. 5'9")`}
                    aria-label="Your height for Fit Twin matching"
                    className="min-h-11 rounded-lg border border-line bg-surface px-3.5 text-sm text-ink placeholder:text-ink-muted"
                  />
                  <input
                    type="text"
                    value={fitBuild}
                    onChange={(e) => setFitBuild(e.target.value)}
                    placeholder="Build / Fit Type (e.g. Relaxed Fit)"
                    aria-label="Your fit type for Fit Twin matching"
                    className="min-h-11 rounded-lg border border-line bg-surface px-3.5 text-sm text-ink placeholder:text-ink-muted"
                  />
                </div>
              </div>

              <div>
                <span className="block text-sm font-semibold text-ink mb-2">
                  Primary category / persona
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {PERSONA_CATEGORIES.map((item) => {
                    const active = persona === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setPersona(item)}
                        aria-pressed={active}
                        className={`min-h-11 rounded-lg border px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                          active
                            ? 'border-accent bg-accent text-ink-on-accent font-semibold'
                            : 'border-line bg-surface text-ink hover:border-line-strong'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* DM Privacy Toggle */}
              <div className="rounded-xl border border-line bg-surface p-4 flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-ink">Disable Direct Messages</h3>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    When turned on, the Message button is hidden from your profile and others cannot
                    DM you.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={!allowDms}
                  aria-label="Disable Direct Messages"
                  onClick={() => setAllowDms((prev) => !prev)}
                  className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border transition-colors ${
                    !allowDms
                      ? 'border-terracotta-border bg-terracotta'
                      : 'border-line-strong bg-card'
                  }`}
                >
                  <span
                    className={`inline-block h-6 w-6 transform rounded-full transition-transform ${
                      !allowDms ? 'translate-x-7 bg-ink-on-accent' : 'translate-x-1 bg-ink'
                    }`}
                  />
                </button>
              </div>

              <div className="flex justify-end gap-3 pt-2 border-t border-line">
                <button
                  type="button"
                  onClick={handleGoToStep2}
                  className="min-h-11 rounded-lg bg-accent px-6 py-2.5 text-sm font-bold text-ink-on-accent hover:bg-accent-hover"
                >
                  Next: Build Avatar
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <AvatarBuilder value={avatar} onChange={setAvatar} />
              <div className="flex items-center justify-between gap-3 pt-2 border-t border-line">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="min-h-11 rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="min-h-11 rounded-lg bg-accent px-6 py-2.5 text-sm font-bold text-ink-on-accent hover:bg-accent-hover"
                >
                  Next: Taste & Exclusions
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="rounded-xl border border-line bg-surface p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-base font-bold text-ink">
                      Currently Exploring Mode
                    </h3>
                    <p className="mt-1 text-sm text-ink-muted">
                      Not locked into one aesthetic yet? Turn this on to browse broadly and block
                      only the fits, colors, or vibes you want to skip.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={isExploring}
                    aria-label="Toggle Currently Exploring mode"
                    onClick={() => setIsExploring(!isExploring)}
                    className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border transition-colors ${
                      isExploring
                        ? 'border-accent-border bg-accent'
                        : 'border-line-strong bg-card'
                    }`}
                  >
                    <span
                      className={`inline-block h-6 w-6 transform rounded-full transition-transform ${
                        isExploring ? 'translate-x-7 bg-ink-on-accent' : 'translate-x-1 bg-ink'
                      }`}
                    />
                  </button>
                </div>

                {isExploring && (
                  <div className="mt-4 pt-4 border-t border-line space-y-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-accent-ink">
                        Exclusion Filter Builder (Exploring, EXCEPT:)
                      </p>
                      <p className="mt-1 text-xs text-ink-muted">
                        Matching outfits are filtered out of your For You feed automatically.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {EXCLUSION_PRESETS.map((preset) => {
                        const key = normalizeExclusionKey(preset.label);
                        const selected = exclusions.some((rule) => rule.normalizedKey === key);
                        return (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() => togglePresetExclusion(preset.dimension, preset.label)}
                            aria-pressed={selected}
                            className={`min-h-11 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${
                              selected
                                ? 'border-terracotta bg-terracotta text-ink-on-accent'
                                : 'border-line bg-card text-ink hover:border-line-strong'
                            }`}
                          >
                            {selected ? `× ${preset.label}` : `+ ${preset.label}`}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <label htmlFor="exclusion-dim" className="sr-only">
                        Exclusion dimension
                      </label>
                      <select
                        id="exclusion-dim"
                        value={customDimension}
                        onChange={(e) => setCustomDimension(e.target.value as ExclusionDimension)}
                        className="min-h-11 rounded-lg border border-line bg-card px-3 py-2 text-sm text-ink"
                      >
                        <option value="fit">Fit</option>
                        <option value="color">Color</option>
                        <option value="vibe">Vibe</option>
                        <option value="custom">Custom</option>
                      </select>
                      <label htmlFor="custom-exclusion-input" className="sr-only">
                        Add custom exclusion rule
                      </label>
                      <input
                        id="custom-exclusion-input"
                        type="text"
                        value={customExclusionInput}
                        onChange={(e) => setCustomExclusionInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddCustomExclusion();
                          }
                        }}
                        placeholder="Add custom rule (e.g. No turtleneck)"
                        className="flex-1 min-h-11 rounded-lg border border-line bg-card px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted"
                      />
                      <button
                        type="button"
                        onClick={handleAddCustomExclusion}
                        className="min-h-11 rounded-lg border border-accent-border bg-card px-4 py-2 text-sm font-semibold text-accent-ink hover:bg-accent hover:text-ink-on-accent"
                      >
                        Add Rule
                      </button>
                    </div>

                    <div className="rounded-lg border border-line bg-card p-3">
                      <p className="text-xs font-semibold text-ink-muted mb-2">
                        Active profile tags:
                      </p>
                      {exclusions.length === 0 ? (
                        <p className="text-xs text-ink-muted">
                          Exploring openly with no exclusions added yet.
                        </p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          <span className="inline-flex items-center rounded-md bg-accent px-2.5 py-1 text-xs font-bold text-ink-on-accent">
                            Exploring, EXCEPT:
                          </span>
                          {exclusions.map((rule) => (
                            <button
                              key={rule.id}
                              type="button"
                              onClick={() =>
                                setExclusions(exclusions.filter((item) => item.id !== rule.id))
                              }
                              aria-label={`Remove exclusion ${rule.label}`}
                              className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-terracotta-border bg-terracotta-tint px-2.5 py-1 text-xs font-semibold text-terracotta-ink hover:bg-terracotta hover:text-ink-on-accent"
                            >
                              <span>{rule.label}</span>
                              <span aria-hidden="true">×</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Muted Keywords Filter */}
              <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
                <div>
                  <h3 className="text-sm font-bold text-ink">Muted Keywords</h3>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    Hide posts and Need Suggestions containing specific words (e.g. tuxedo, neon).
                  </p>
                </div>
                <div className="flex gap-2">
                  <label htmlFor="muted-keyword-input" className="sr-only">
                    Add muted keyword
                  </label>
                  <input
                    id="muted-keyword-input"
                    type="text"
                    value={mutedKeywordInput}
                    onChange={(e) => setMutedKeywordInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddMutedKeyword();
                      }
                    }}
                    placeholder="Mute word (e.g. puffer)"
                    className="flex-1 min-h-10 rounded-lg border border-line bg-card px-3 text-xs text-ink placeholder:text-ink-muted"
                  />
                  <button
                    type="button"
                    onClick={handleAddMutedKeyword}
                    className="min-h-10 rounded-lg border border-aqua-border bg-aqua-tint px-3.5 text-xs font-bold text-aqua-ink"
                  >
                    Mute Word
                  </button>
                </div>
                {mutedKeywords.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {mutedKeywords.map((kw) => (
                      <button
                        key={kw}
                        type="button"
                        onClick={() => setMutedKeywords(mutedKeywords.filter((w) => w !== kw))}
                        className="inline-flex min-h-8 items-center gap-1 rounded-md border border-aqua-border bg-card px-2.5 py-0.5 text-xs font-semibold text-aqua-ink"
                      >
                        <span>Muted: {kw}</span>
                        <span aria-hidden="true">×</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <span className="block text-sm font-semibold text-ink mb-2">
                  Outfit goals
                </span>
                <div className="flex flex-wrap gap-2">
                  {OUTFIT_GOAL_OPTIONS.map((goal) => {
                    const active = goals.includes(goal);
                    return (
                      <button
                        key={goal}
                        type="button"
                        onClick={() => toggleSelection(goal, goals, setGoals)}
                        aria-pressed={active}
                        className={`min-h-11 inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                          active
                            ? 'border-accent-border bg-accent-tint text-accent-ink'
                            : 'border-line bg-surface text-ink hover:border-line-strong'
                        }`}
                      >
                        {active && <CheckIcon className="w-3.5 h-3.5" />}
                        <span>{goal}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className={isExploring ? 'opacity-75' : ''}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-ink">
                    Preferred aesthetics
                  </span>
                  {isExploring && (
                    <span className="text-xs text-ink-muted">
                      Optional while Exploring mode is on
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {AESTHETIC_OPTIONS.map((style) => {
                    const active = aesthetics.includes(style);
                    return (
                      <button
                        key={style}
                        type="button"
                        onClick={() => toggleSelection(style, aesthetics, setAesthetics)}
                        aria-pressed={active}
                        className={`min-h-11 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                          active
                            ? 'border-accent bg-accent text-ink-on-accent font-semibold'
                            : 'border-line bg-surface text-ink hover:border-line-strong'
                        }`}
                      >
                        {style}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-3 border-t border-line">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="min-h-11 rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink hover:border-line-strong"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="min-h-11 rounded-lg bg-accent px-6 py-2.5 text-sm font-bold text-ink-on-accent hover:bg-accent-hover"
                >
                  Save Anonymous Profile
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
