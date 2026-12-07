import { useState } from 'react';
import { Briefcase, GraduationCap, BookOpenCheck, TrendingUp, LogOut, Award } from 'lucide-react';
import { JOB_CATALOG, UNIVERSITY_MAJORS } from '../sim/data';
import { formatMoney } from '../sim/engine';
import type { LifeState } from '../sim/types';

interface CareerPanelProps {
  state: LifeState;
  onStudyHarder: () => void;
  onEnrollUni: (majorId: string, payment: 'scholarship' | 'cash' | 'loan') => void;
  onApplyJob: (jobId: string) => void;
  onWorkHarder: () => void;
  onAskRaise: () => void;
  onQuitJob: () => void;
  onRetire: () => void;
}

const STAGE_NAMES: Record<LifeState['educationStage'], string> = {
  none: 'Дошкольный возраст',
  kindergarten: 'Детский сад',
  elementary: 'Начальная школа',
  middle: 'Средняя школа',
  high: 'Старшая школа',
  university: 'Университет',
  graduated_school: 'Среднее образование',
  graduated_uni: 'Высшее образование',
};

export function CareerPanel({
  state,
  onStudyHarder,
  onEnrollUni,
  onApplyJob,
  onWorkHarder,
  onAskRaise,
  onQuitJob,
  onRetire,
}: CareerPanelProps) {
  const [subTab, setSubTab] = useState<'overview' | 'jobs' | 'uni'>('overview');

  const isInSchool = ['elementary', 'middle', 'high', 'university'].includes(state.educationStage);
  const canEnrollUni =
    state.age >= 17 &&
    state.educationStage !== 'university' &&
    state.prisonYearsLeft === 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl">
        <button
          type="button"
          onClick={() => setSubTab('overview')}
          className={`h-9 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            subTab === 'overview'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Текущий статус
        </button>
        <button
          type="button"
          onClick={() => setSubTab('jobs')}
          className={`h-9 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            subTab === 'jobs'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Вакансии
        </button>
        <button
          type="button"
          onClick={() => setSubTab('uni')}
          className={`h-9 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            subTab === 'uni'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Университет
        </button>
      </div>

      {subTab === 'overview' && (
        <div className="space-y-4">
          {/* Education block */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <GraduationCap className="w-5 h-5 text-slate-700 shrink-0" />
                <div>
                  <div className="text-sm font-bold text-slate-900">
                    {STAGE_NAMES[state.educationStage]}
                  </div>
                  <div className="text-xs text-slate-500">
                    {state.educationStage === 'university' && state.universityMajor
                      ? `${UNIVERSITY_MAJORS.find((m) => m.id === state.universityMajor)?.name ?? ''} · Осталось ${state.universityYearsLeft} г.`
                      : state.completedDegrees.length > 0
                        ? `Дипломов: ${state.completedDegrees.length}`
                        : isInSchool
                          ? `Успеваемость: ${state.schoolPerformance}%`
                          : 'Доступно обучение в вузе с 17 лет'}
                  </div>
                </div>
              </div>
            </div>

            {isInSchool && (
              <button
                type="button"
                onClick={onStudyHarder}
                className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-xs font-semibold text-slate-900 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <BookOpenCheck className="w-4 h-4 text-emerald-700" />
                <span>Учиться усерднее</span>
              </button>
            )}
          </div>

          {/* Active job block */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Briefcase className="w-5 h-5 text-slate-700 shrink-0" />
                <div>
                  <div className="text-sm font-bold text-slate-900">
                    {state.job
                      ? state.job.title
                      : state.isRetired
                        ? 'На пенсии'
                        : 'Нет постоянной работы'}
                  </div>
                  <div className="text-xs text-slate-500 font-mono-num">
                    {state.job
                      ? `${formatMoney(state.job.salary)}/год · Эффективность ${state.job.performance}%`
                      : state.isRetired
                        ? `Пенсия: ${formatMoney(state.pension)}/год`
                        : state.age >= 14
                          ? 'Выберите подработку или карьеру во вкладке «Вакансии»'
                          : 'Первые подработки откроются с 14 лет'}
                  </div>
                </div>
              </div>
            </div>

            {state.job && (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onWorkHarder}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-xs font-semibold text-slate-900 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Работать усерднее</span>
                </button>
                <button
                  type="button"
                  onClick={onAskRaise}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-xs font-semibold text-slate-900 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Award className="w-3.5 h-3.5 text-sky-700" />
                  <span>Просить надбавку</span>
                </button>
                {state.age >= 58 && (
                  <button
                    type="button"
                    onClick={onRetire}
                    className="min-h-[44px] px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>Выйти на пенсию</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onQuitJob}
                  className={`min-h-[44px] px-3 py-2 rounded-xl bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-300 text-xs font-semibold text-rose-700 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    state.age < 58 ? 'col-span-2' : ''
                  }`}
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Уволиться</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'jobs' && (
        <div className="space-y-2.5 max-h-[420px] overflow-y-auto chronicle-scroll pr-1">
          {state.age < 14 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              Первые подработки откроются с 14 лет, а полноценная карьера — с 18 лет.
            </p>
          ) : (
            JOB_CATALOG.map((job) => {
              const meetsAge = state.age >= job.minAge;
              const meetsDegree =
                !job.requiredDegree || state.completedDegrees.includes(job.requiredDegree);
              const meetsSmarts = state.stats.smarts >= job.minSmarts;
              const eligible = meetsAge && meetsDegree && meetsSmarts && state.prisonYearsLeft === 0;
              const isCurrent = state.job?.definitionId === job.id;
              const degreeName = job.requiredDegree
                ? UNIVERSITY_MAJORS.find((m) => m.id === job.requiredDegree)?.name
                : null;

              return (
                <div
                  key={job.id}
                  className="p-3.5 rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 truncate">{job.title}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {job.trackName} · от <span className="font-mono-num">{formatMoney(job.baseSalary)}</span>/год
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {degreeName ? `Нужен диплом: ${degreeName}` : `С ${job.minAge} лет`}
                      {job.minSmarts > 0 ? ` · Интеллект ${job.minSmarts}+` : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!eligible || isCurrent}
                    onClick={() => onApplyJob(job.id)}
                    className={`min-h-[44px] px-3.5 rounded-xl text-xs font-semibold shrink-0 whitespace-nowrap transition-colors ${
                      isCurrent
                        ? 'bg-slate-100 text-slate-500 cursor-default'
                        : eligible
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {isCurrent ? 'Текущая' : 'Устроиться'}
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}

      {subTab === 'uni' && (
        <div className="space-y-2.5 max-h-[420px] overflow-y-auto chronicle-scroll pr-1">
          {!canEnrollUni ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              {state.educationStage === 'university'
                ? `Вы уже учитесь на факультете «${UNIVERSITY_MAJORS.find((m) => m.id === state.universityMajor)?.name ?? ''}» (осталось ${state.universityYearsLeft} г.).`
                : 'Поступление в университет доступно с 17 лет.'}
            </p>
          ) : (
            UNIVERSITY_MAJORS.map((major) => {
              const hasDegree = state.completedDegrees.includes(major.id);
              const totalCost = major.tuitionPerYear * 4;
              const smartsOk = state.stats.smarts >= major.minSmarts;
              const canGrant = state.stats.smarts >= 75 && state.schoolPerformance >= 75;
              const canCash = state.money >= totalCost;

              return (
                <div
                  key={major.id}
                  className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2.5"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900">{major.name}</span>
                      <span className="font-mono-num text-xs text-slate-600">
                        {formatMoney(totalCost)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{major.description}</p>
                    <div className="text-[11px] text-slate-500 mt-1">
                      Мин. интеллект: {major.minSmarts} · Срок: 4 года
                    </div>
                  </div>
                  {hasDegree ? (
                    <div className="text-xs font-semibold text-emerald-700">Диплом получен</div>
                  ) : (
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        disabled={!smartsOk || !canGrant}
                        onClick={() => onEnrollUni(major.id, 'scholarship')}
                        className={`min-h-[40px] px-2 rounded-lg text-[11px] font-semibold transition-colors ${
                          smartsOk && canGrant
                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer'
                            : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        Грант
                      </button>
                      <button
                        type="button"
                        disabled={!smartsOk || !canCash}
                        onClick={() => onEnrollUni(major.id, 'cash')}
                        className={`min-h-[40px] px-2 rounded-lg text-[11px] font-semibold transition-colors ${
                          smartsOk && canCash
                            ? 'bg-slate-900 hover:bg-slate-800 text-white cursor-pointer'
                            : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        Оплатить
                      </button>
                      <button
                        type="button"
                        disabled={!smartsOk}
                        onClick={() => onEnrollUni(major.id, 'loan')}
                        className={`min-h-[40px] px-2 rounded-lg text-[11px] font-semibold transition-colors ${
                          smartsOk
                            ? 'bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 cursor-pointer'
                            : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        В кредит
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
