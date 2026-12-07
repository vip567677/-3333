import { useEffect, useState } from 'react';
import {
  Briefcase,
  Users,
  Wallet,
  Sparkles,
  Plus,
  Volume2,
  VolumeX,
  RotateCcw,
  ScrollText,
} from 'lucide-react';
import {
  adoptPet,
  ageUpOneYear,
  applyForJob,
  askForRaise,
  buyAsset,
  computeTombstone,
  createNewLife,
  enrollUniversity,
  findRomanticPartner,
  formatMoney,
  getAgeWord,
  getNetWorth,
  interactPet,
  interactRelationship,
  investMoney,
  performActivity,
  performPrisonAction,
  postToBlog,
  quitJob,
  resolveEventChoice,
  retireFromJob,
  sellAsset,
  startSocialBlog,
  studyHarder,
  withdrawInvestment,
  workHarder,
  type ActionFeedback,
  type RelationshipActionType,
} from './sim/engine';
import { soundFX } from './sim/sound';
import type {
  ActivityId,
  LifeState,
  LogEntry,
  LogTone,
  NewLifeOptions,
  Pet,
  PrisonActionId,
  TombstoneRecord,
} from './sim/types';
import { TitleScreen } from './components/TitleScreen';
import { CharacterPortrait } from './components/CharacterPortrait';
import { StatMeters } from './components/StatMeters';
import { EventCard } from './components/EventCard';
import { CareerPanel } from './components/CareerPanel';
import { RelationshipsPanel } from './components/RelationshipsPanel';
import { AssetsPanel } from './components/AssetsPanel';
import { ActivitiesPanel } from './components/ActivitiesPanel';
import { TombstoneModal } from './components/TombstoneModal';

type ActionTab = 'career' | 'relations' | 'assets' | 'activities';
type MobilePane = 'chronicle' | ActionTab;

const ACTIVE_LIFE_KEY = 'hronika_zhizni_active_v2';
const ARCHIVE_KEY = 'hronika_zhizni_archive_v1';

function loadSavedLife(): LifeState | null {
  try {
    const raw = localStorage.getItem(ACTIVE_LIFE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LifeState;
    if (!parsed || typeof parsed.age !== 'number') return null;
    return {
      ...parsed,
      pets: parsed.pets ?? [],
      social: parsed.social ?? { active: false, followers: 0, fame: 0 },
    };
  } catch {
    return null;
  }
}

function loadArchive(): TombstoneRecord[] {
  try {
    const raw = localStorage.getItem(ARCHIVE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as TombstoneRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function groupLogsByAge(logs: LogEntry[]): Array<{ age: number; entries: LogEntry[] }> {
  const groups: Array<{ age: number; entries: LogEntry[] }> = [];
  for (const entry of logs) {
    const last = groups[groups.length - 1];
    if (last && last.age === entry.age) {
      last.entries.push(entry);
    } else {
      groups.push({ age: entry.age, entries: [entry] });
    }
  }
  return groups;
}

export default function App() {
  const autostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [life, setLife] = useState<LifeState | null>(() => {
    const saved = loadSavedLife();
    if (saved) return saved;
    if (autostart) return createNewLife();
    return null;
  });

  const [archive, setArchive] = useState<TombstoneRecord[]>(() => loadArchive());
  const [activeTab, setActiveTab] = useState<ActionTab>('career');
  const [mobilePane, setMobilePane] = useState<MobilePane>('chronicle');
  const [notice, setNotice] = useState<{ text: string; tone: LogTone } | null>(null);
  const [muted, setMuted] = useState(false);
  const [tombstone, setTombstone] = useState<TombstoneRecord | null>(() => {
    const saved = loadSavedLife();
    return saved && !saved.isAlive ? computeTombstone(saved) : null;
  });

  // Sync document.body.dataset.state
  useEffect(() => {
    if (!life) {
      document.body.dataset.state = 'title';
    } else if (!life.isAlive) {
      document.body.dataset.state = 'gameover';
    } else {
      document.body.dataset.state = 'playing';
    }
  }, [life]);

  useEffect(() => {
    try {
      if (life) {
        localStorage.setItem(ACTIVE_LIFE_KEY, JSON.stringify(life));
      } else {
        localStorage.removeItem(ACTIVE_LIFE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [life]);

  useEffect(() => {
    try {
      localStorage.setItem(ARCHIVE_KEY, JSON.stringify(archive));
    } catch {
      // Ignore storage quota errors
    }
  }, [archive]);

  const toggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      soundFX.muted = next;
      return next;
    });
  };

  const commitDeathIfNeeded = (nextState: LifeState) => {
    if (!nextState.isAlive) {
      const record = computeTombstone(nextState);
      setTombstone(record);
      setArchive((prev) => {
        if (prev.some((item) => item.id === record.id)) return prev;
        return [record, ...prev].slice(0, 20);
      });
      soundFX.playWarning();
    }
  };

  const handleStartLife = (options: NewLifeOptions) => {
    const created = createNewLife(options);
    setLife(created);
    setTombstone(null);
    setNotice(null);
    setActiveTab('career');
    setMobilePane('chronicle');
    soundFX.playPositive();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  };

  const handleReturnTitle = () => {
    setLife(null);
    setTombstone(null);
    setNotice(null);
  };

  const applyFeedback = (fb: ActionFeedback) => {
    setLife(fb.state);
    setNotice({ text: fb.message, tone: fb.tone });
    if (fb.tone === 'warning' || fb.tone === 'negative') {
      soundFX.playWarning();
    } else {
      soundFX.playPositive();
    }
    commitDeathIfNeeded(fb.state);
  };

  const handleAgeUp = () => {
    if (!life || !life.isAlive) return;
    if (life.pendingEvent) {
      setNotice({ text: 'Сначала выберите решение в открывшемся событии.', tone: 'warning' });
      soundFX.playWarning();
      return;
    }
    const next = ageUpOneYear(life);
    setLife(next);
    setNotice(null);
    setMobilePane('chronicle');
    soundFX.playTick();
    commitDeathIfNeeded(next);
  };

  const handleEventChoice = (choiceId: string) => {
    if (!life || !life.pendingEvent) return;
    const next = resolveEventChoice(life, choiceId);
    setLife(next);
    const latest = next.logs[0];
    if (latest) {
      if (latest.tone === 'negative' || latest.tone === 'warning') {
        soundFX.playWarning();
      } else {
        soundFX.playPositive();
      }
    }
    if (next.prisonYearsLeft > 0) {
      setActiveTab('activities');
    }
    commitDeathIfNeeded(next);
  };

  // Keyboard shortcuts: Enter/Space on Title, Space to age up when idle, M to mute
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT';
      if (isTyping) return;

      if (!life && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleStartLife({});
      } else if (e.key === 'm' || e.key === 'M' || e.key === 'ь' || e.key === 'Ь') {
        toggleMute();
      } else if (
        life &&
        life.isAlive &&
        !life.pendingEvent &&
        e.key === ' ' &&
        target?.tagName !== 'BUTTON'
      ) {
        e.preventDefault();
        handleAgeUp();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!life) {
    return (
      <TitleScreen
        onStart={handleStartLife}
        tombstones={archive}
        onClearHistory={() => setArchive([])}
      />
    );
  }

  const netWorth = getNetWorth(life);
  const partner = life.relationships.find(
    (r) => (r.role === 'partner' || r.role === 'spouse') && r.isAlive,
  );
  const groupedLogs = groupLogsByAge(life.logs);

  const stageLabel =
    life.prisonYearsLeft > 0
      ? `Заключённый · осталось ${getAgeWord(life.prisonYearsLeft)}`
      : life.job
        ? life.job.title
        : life.isRetired
          ? 'На пенсии'
          : life.educationStage === 'university'
            ? 'Студент вуза'
            : life.age < 3
              ? 'Младенец'
              : life.age < 6
                ? 'Дошкольник'
                : life.age < 18
                  ? 'Школьник'
                  : 'В поисках пути';

  const tabItems: Array<{ id: ActionTab; label: string; icon: typeof Briefcase }> = [
    { id: 'career', label: 'Карьера', icon: Briefcase },
    { id: 'relations', label: 'Люди', icon: Users },
    { id: 'assets', label: 'Активы', icon: Wallet },
    { id: 'activities', label: 'Занятия', icon: Sparkles },
  ];

  const renderActionContent = (tab: ActionTab) => {
    switch (tab) {
      case 'career':
        return (
          <CareerPanel
            state={life}
            onStudyHarder={() => applyFeedback(studyHarder(life))}
            onEnrollUni={(majorId, pay) => applyFeedback(enrollUniversity(life, majorId, pay))}
            onApplyJob={(jobId) => applyFeedback(applyForJob(life, jobId))}
            onWorkHarder={() => applyFeedback(workHarder(life))}
            onAskRaise={() => applyFeedback(askForRaise(life))}
            onQuitJob={() => applyFeedback(quitJob(life))}
            onRetire={() => applyFeedback(retireFromJob(life))}
          />
        );
      case 'relations':
        return (
          <RelationshipsPanel
            state={life}
            onFindPartner={() => applyFeedback(findRomanticPartner(life))}
            onInteract={(personId: string, action: RelationshipActionType) =>
              applyFeedback(interactRelationship(life, personId, action))
            }
          />
        );
      case 'assets':
        return (
          <AssetsPanel
            state={life}
            onBuyAsset={(id) => applyFeedback(buyAsset(life, id))}
            onSellAsset={(uid) => applyFeedback(sellAsset(life, uid))}
            onInvest={(pid, amt) => applyFeedback(investMoney(life, pid, amt))}
            onWithdrawInvestment={(pid) => applyFeedback(withdrawInvestment(life, pid))}
          />
        );
      case 'activities':
        return (
          <ActivitiesPanel
            state={life}
            onActivity={(actId: ActivityId) => applyFeedback(performActivity(life, actId))}
            onAdoptPet={(species: Pet['species']) => applyFeedback(adoptPet(life, species))}
            onInteractPet={(petId, act) => applyFeedback(interactPet(life, petId, act))}
            onStartBlog={() => applyFeedback(startSocialBlog(life))}
            onPostBlog={() => applyFeedback(postToBlog(life))}
            onPrisonAction={(act: PrisonActionId) => applyFeedback(performPrisonAction(life, act))}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#EEF1F4] text-slate-900 pb-20 lg:pb-6">
      {/* Bold Deep Slate Game Shell Header */}
      <header className="bg-slate-900 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-display text-lg font-bold text-white whitespace-nowrap">
              Хроника Жизни
            </span>
            <span className="hidden sm:inline text-xs text-slate-500" aria-hidden="true">
              ·
            </span>
            <span className="hidden sm:inline text-xs font-medium text-slate-300 truncate">
              {life.firstName} {life.lastName} · {getAgeWord(life.age)} · {stageLabel}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Включить звук' : 'Выключить звук'}
              title={muted ? 'Включить звук (M)' : 'Выключить звук (M)'}
              className="w-10 h-10 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={handleReturnTitle}
              className="h-10 px-3.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Новая жизнь</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main 3-Column Desktop Workspace / Responsive Mobile Stack */}
      <main className="max-w-7xl mx-auto px-4 lg:px-6 pt-4 lg:pt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-start">
        {/* Left Column: Character Dossier & Stats */}
        <aside
          className={`lg:col-span-3 space-y-4 ${
            mobilePane !== 'chronicle' ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-5 shadow-xs">
            <div className="flex items-center gap-3.5">
              <CharacterPortrait
                age={life.age}
                gender={life.gender}
                appearance={life.appearance}
                happiness={life.stats.happiness}
                health={life.stats.health}
                isAlive={life.isAlive}
                prisonYearsLeft={life.prisonYearsLeft}
                jobDefinitionId={life.job?.definitionId ?? null}
                educationStage={life.educationStage}
                fame={life.social?.fame ?? 0}
                netWorth={netWorth}
                size={78}
              />
              <div className="min-w-0">
                <h1 className="text-lg font-bold text-slate-900 truncate">
                  {life.firstName} {life.lastName}
                </h1>
                <div className="text-xs font-semibold text-emerald-700 mt-0.5 truncate">
                  {stageLabel}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {getAgeWord(life.age)} · {life.city}, {life.countryName}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-100">
              <div>
                <div className="text-[11px] font-semibold text-slate-500">Наличные</div>
                <div
                  data-testid="cash-balance"
                  className={`font-mono-num text-base font-bold mt-0.5 ${
                    life.money < 0 ? 'text-rose-600' : 'text-emerald-700'
                  }`}
                >
                  {formatMoney(life.money)}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-semibold text-slate-500">Капитал</div>
                <div className="font-mono-num text-base font-bold text-slate-900 mt-0.5">
                  {formatMoney(netWorth)}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <StatMeters stats={life.stats} />
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
              {partner && (
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">
                    {partner.role === 'spouse' ? 'Супруг(а):' : 'Пара:'}
                  </span>
                  <span className="font-semibold text-slate-900 text-right truncate">
                    {partner.name}
                  </span>
                </div>
              )}
              {(life.pets ?? []).filter((p) => p.isAlive).length > 0 && (
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Питомцы:</span>
                  <span className="font-semibold text-slate-900 text-right truncate">
                    {(life.pets ?? [])
                      .filter((p) => p.isAlive)
                      .map((p) => p.name)
                      .join(', ')}
                  </span>
                </div>
              )}
              {life.social?.active && (
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Подписчики:</span>
                  <span className="font-mono-num font-semibold text-slate-900">
                    {life.social.followers.toLocaleString('ru-RU')}
                    {life.social.fame > 0 ? ` · Слава ${life.social.fame}%` : ''}
                  </span>
                </div>
              )}
              {life.debt > 0 && (
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Учебный долг:</span>
                  <span className="font-mono-num font-semibold text-rose-600">
                    {formatMoney(life.debt)}
                  </span>
                </div>
              )}
              {life.conditions.length > 0 && (
                <div className="pt-1 text-amber-700 font-medium">
                  Диагнозы: {life.conditions.join(', ')}
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* Center Column: Life Chronicle Feed */}
        <section
          aria-label="Лента событий"
          className={`lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col shadow-xs ${
            mobilePane !== 'chronicle' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900">Хроника событий</h2>
            <span className="font-mono-num text-xs font-semibold text-slate-500">
              Возраст: {getAgeWord(life.age)}
            </span>
          </div>

          {notice && (
            <div
              role="status"
              className={`mt-3.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold border ${
                notice.tone === 'negative'
                  ? 'bg-rose-50 border-rose-200 text-rose-800'
                  : notice.tone === 'warning'
                    ? 'bg-amber-50 border-amber-200 text-amber-800'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-800'
              }`}
            >
              {notice.text}
            </div>
          )}

          <div
            data-testid="chronicle-feed"
            className="mt-4 space-y-3.5 overflow-y-auto chronicle-scroll pr-1 max-h-[520px] lg:max-h-[calc(100vh-225px)]"
          >
            {groupedLogs.map((group, groupIdx) => (
              <div
                key={`${group.age}_${groupIdx}`}
                className={
                  groupIdx === 0
                    ? 'p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5'
                    : 'space-y-1.5 pt-2 border-t border-slate-100'
                }
              >
                <div className="text-xs font-bold text-slate-500">
                  Возраст: {getAgeWord(group.age)}
                </div>
                {group.entries.map((entry) => (
                  <p
                    key={entry.id}
                    className={`text-sm leading-relaxed ${
                      entry.tone === 'milestone'
                        ? 'font-semibold text-slate-900'
                        : entry.tone === 'negative'
                          ? 'text-rose-700 font-medium'
                          : entry.tone === 'warning'
                            ? 'text-amber-800'
                            : entry.tone === 'positive'
                              ? 'text-emerald-800'
                              : 'text-slate-700'
                    }`}
                  >
                    {entry.text}
                  </p>
                ))}
              </div>
            ))}
          </div>
        </section>

        {/* Right Column: Age Up CTA + Interactive Action Tabs */}
        <section
          aria-label="Управление жизнью"
          className={`lg:col-span-4 space-y-4 ${
            mobilePane === 'chronicle' ? 'hidden lg:block' : 'block'
          }`}
        >
          {/* Desktop Age Up Button */}
          <div className="hidden lg:block bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-2">
            <button
              type="button"
              data-testid="age-up-btn"
              onClick={handleAgeUp}
              disabled={!life.isAlive || Boolean(life.pendingEvent)}
              className={`w-full h-14 px-6 rounded-xl font-bold text-base inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap ${
                !life.isAlive || life.pendingEvent
                  ? 'bg-amber-100 text-amber-900 border border-amber-200 cursor-not-allowed'
                  : 'bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white cursor-pointer shadow-sm'
              }`}
            >
              {life.pendingEvent ? (
                <span>Примите решение в окне</span>
              ) : (
                <>
                  <Plus className="w-5 h-5" />
                  <span>Прожить год ({life.age} → {life.age + 1})</span>
                </>
              )}
            </button>
            <div className="text-[11px] text-slate-400 text-center">
              Пробел — быстрый переход к следующему году
            </div>
          </div>

          {/* Category Switcher & Panel */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-4 shadow-xs">
            <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-xl">
              {tabItems.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setMobilePane(tab.id);
                    }}
                    className={`h-10 px-1 sm:px-2 rounded-lg text-[11px] sm:text-xs font-semibold inline-flex items-center justify-center gap-1 sm:gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {renderActionContent(activeTab)}
          </div>
        </section>
      </main>

      {/* Mobile Sticky Bottom Dock (<= 64px height, < 8% of 844px viewport) */}
      <nav
        aria-label="Быстрая навигация"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white border-t border-slate-200 px-2 grid grid-cols-5 items-center gap-1"
      >
        <button
          type="button"
          onClick={() => setMobilePane('chronicle')}
          className={`h-12 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold ${
            mobilePane === 'chronicle' ? 'text-emerald-700 bg-emerald-50' : 'text-slate-600'
          }`}
        >
          <ScrollText className="w-4 h-4" />
          <span>Лента</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('career');
            setMobilePane('career');
          }}
          className={`h-12 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold ${
            mobilePane === 'career' ? 'text-emerald-700 bg-emerald-50' : 'text-slate-600'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          <span>Карьера</span>
        </button>

        <button
          type="button"
          onClick={handleAgeUp}
          disabled={!life.isAlive || Boolean(life.pendingEvent)}
          aria-label="Прожить год"
          className="h-12 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-amber-200 disabled:text-amber-900 text-white flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>+1 Год</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('relations');
            setMobilePane('relations');
          }}
          className={`h-12 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold ${
            mobilePane === 'relations' ? 'text-emerald-700 bg-emerald-50' : 'text-slate-600'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Люди</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('activities');
            setMobilePane('activities');
          }}
          className={`h-12 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold ${
            mobilePane === 'activities' || mobilePane === 'assets'
              ? 'text-emerald-700 bg-emerald-50'
              : 'text-slate-600'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Занятия</span>
        </button>
      </nav>

      {/* Centered Dramatic Event Modal */}
      {life.pendingEvent && (
        <EventCard event={life.pendingEvent} onChoose={handleEventChoice} />
      )}

      {/* End-of-Life Obituary Modal */}
      {tombstone && (
        <TombstoneModal
          record={tombstone}
          onStartNewLife={() => handleStartLife({})}
          onReturnTitle={handleReturnTitle}
        />
      )}
    </div>
  );
}
