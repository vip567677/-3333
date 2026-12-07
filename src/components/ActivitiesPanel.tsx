import { useState } from 'react';
import {
  Dumbbell,
  BookOpen,
  Sparkles,
  Stethoscope,
  Plane,
  Ticket,
  Scissors,
  Users,
  AlertTriangle,
  PawPrint,
  Megaphone,
  ShieldAlert,
  Lock,
} from 'lucide-react';
import { PET_CATALOG } from '../sim/data';
import { formatMoney, getAgeWord } from '../sim/engine';
import type { ActivityId, LifeState, Pet, PrisonActionId } from '../sim/types';

interface ActivitiesPanelProps {
  state: LifeState;
  onActivity: (activityId: ActivityId) => void;
  onAdoptPet: (species: Pet['species']) => void;
  onInteractPet: (petId: string, action: 'play' | 'vet') => void;
  onStartBlog: () => void;
  onPostBlog: () => void;
  onPrisonAction: (action: PrisonActionId) => void;
}

interface ActivityDef {
  id: ActivityId;
  title: string;
  subtitle: string;
  minAge: number;
  icon: typeof Dumbbell;
  risky?: boolean;
}

const ACTIVITIES: ActivityDef[] = [
  {
    id: 'gym',
    title: 'Тренажёрный зал',
    subtitle: '+Здоровье, +Внешность · $400 (с 18 лет)',
    minAge: 12,
    icon: Dumbbell,
  },
  {
    id: 'library',
    title: 'Библиотека',
    subtitle: '+Интеллект и успеваемость · Бесплатно',
    minAge: 6,
    icon: BookOpen,
  },
  {
    id: 'meditate',
    title: 'Медитация',
    subtitle: '+Счастье и душевный покой · Бесплатно',
    minAge: 8,
    icon: Sparkles,
  },
  {
    id: 'doctor',
    title: 'Приём у врача',
    subtitle: 'Осмотр и лечение болезней · $800 (с 18 лет)',
    minAge: 0,
    icon: Stethoscope,
  },
  {
    id: 'new_friend',
    title: 'Завести друга',
    subtitle: 'Новое знакомство в кругу общения',
    minAge: 6,
    icon: Users,
  },
  {
    id: 'stylist',
    title: 'Имидж-студия',
    subtitle: '+Внешность и уверенность · $1 200',
    minAge: 14,
    icon: Scissors,
  },
  {
    id: 'vacation',
    title: 'Отпуск у моря',
    subtitle: 'Большой заряд счастья · $3 500',
    minAge: 18,
    icon: Plane,
  },
  {
    id: 'lottery',
    title: 'Лотерейный билет',
    subtitle: 'Шанс выиграть до $250 000 · $50',
    minAge: 18,
    icon: Ticket,
  },
  {
    id: 'crime_pickpocket',
    title: 'Мелкая кража',
    subtitle: 'Быстрые деньги, риск ареста на 1 год',
    minAge: 15,
    icon: AlertTriangle,
    risky: true,
  },
  {
    id: 'crime_heist',
    title: 'Крупная афера',
    subtitle: 'Большой куш, но высокий риск тюрьмы',
    minAge: 15,
    icon: AlertTriangle,
    risky: true,
  },
];

export function ActivitiesPanel({
  state,
  onActivity,
  onAdoptPet,
  onInteractPet,
  onStartBlog,
  onPostBlog,
  onPrisonAction,
}: ActivitiesPanelProps) {
  const [subTab, setSubTab] = useState<'leisure' | 'pets' | 'social'>('leisure');

  if (state.prisonYearsLeft > 0) {
    return (
      <div className="space-y-3">
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-3">
          <Lock className="w-5 h-5 text-rose-700 shrink-0" />
          <div>
            <div className="text-sm font-bold text-rose-900">
              Режим заключения · Осталось {getAgeWord(state.prisonYearsLeft)}
            </div>
            <div className="text-xs text-rose-700">
              Обычные занятия временно недоступны.
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <button
            type="button"
            onClick={() => onPrisonAction('prison_workout')}
            className="w-full min-h-[52px] p-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-left flex items-center gap-3 cursor-pointer"
          >
            <Dumbbell className="w-4 h-4 text-emerald-700 shrink-0" />
            <div>
              <div className="text-sm font-bold text-slate-900">Турники во дворе</div>
              <div className="text-xs text-slate-500">+Здоровье и физическая форма</div>
            </div>
          </button>
          <button
            type="button"
            onClick={() => onPrisonAction('prison_read')}
            className="w-full min-h-[52px] p-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-left flex items-center gap-3 cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-sky-700 shrink-0" />
            <div>
              <div className="text-sm font-bold text-slate-900">Тюремная библиотека</div>
              <div className="text-xs text-slate-500">+Интеллект и спокойствие</div>
            </div>
          </button>
          <button
            type="button"
            onClick={() => onPrisonAction('prison_appeal')}
            className="w-full min-h-[52px] p-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-left flex items-center gap-3 cursor-pointer"
          >
            <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
            <div>
              <div className="text-sm font-bold text-slate-900">Подать апелляцию ($4 500)</div>
              <div className="text-xs text-slate-500">Шанс выйти досрочно через адвоката</div>
            </div>
          </button>
          <button
            type="button"
            onClick={() => onPrisonAction('prison_escape')}
            className="w-full min-h-[52px] p-3 rounded-xl border border-rose-200 bg-rose-50/50 hover:bg-rose-50 text-left flex items-center gap-3 cursor-pointer"
          >
            <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0" />
            <div>
              <div className="text-sm font-bold text-rose-900">Попытаться сбежать</div>
              <div className="text-xs text-rose-700">Риск +2 года к сроку при провале</div>
            </div>
          </button>
        </div>
      </div>
    );
  }

  const livingPets = (state.pets ?? []).filter((p) => p.isAlive);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl">
        <button
          type="button"
          onClick={() => setSubTab('leisure')}
          className={`h-9 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            subTab === 'leisure'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Досуг
        </button>
        <button
          type="button"
          onClick={() => setSubTab('pets')}
          className={`h-9 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            subTab === 'pets'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Питомцы ({livingPets.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('social')}
          className={`h-9 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            subTab === 'social'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Блог и Слава
        </button>
      </div>

      {subTab === 'leisure' && (
        <div className="space-y-2 max-h-[420px] overflow-y-auto chronicle-scroll pr-1">
          {ACTIVITIES.map((act) => {
            const Icon = act.icon;
            const unlocked = state.age >= act.minAge;
            return (
              <button
                key={act.id}
                type="button"
                disabled={!unlocked}
                onClick={() => onActivity(act.id)}
                className={`w-full min-h-[56px] p-3 rounded-xl border text-left flex items-center gap-3 transition-colors ${
                  !unlocked
                    ? 'border-slate-100 bg-slate-50 text-slate-400 cursor-not-allowed'
                    : act.risky
                      ? 'border-rose-200 bg-rose-50/40 hover:bg-rose-50 text-slate-900 cursor-pointer'
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-900 cursor-pointer'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                    !unlocked
                      ? 'bg-slate-100 text-slate-400'
                      : act.risky
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-emerald-50 text-emerald-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold truncate">{act.title}</div>
                  <div className="text-xs text-slate-500 truncate">
                    {state.age < act.minAge ? `Откроется с ${act.minAge} лет` : act.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {subTab === 'pets' && (
        <div className="space-y-3 max-h-[420px] overflow-y-auto chronicle-scroll pr-1">
          {livingPets.length > 0 && (
            <div className="space-y-2">
              {livingPets.map((pet) => (
                <div
                  key={pet.id}
                  className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2.5"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-slate-900">{pet.name}</div>
                      <div className="text-xs text-slate-500">
                        {pet.speciesName} · {getAgeWord(pet.age)}
                      </div>
                    </div>
                    <div className="font-mono-num text-xs font-semibold text-emerald-700">
                      Счастье {pet.happiness}% · Здоровье {pet.health}%
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onInteractPet(pet.id, 'play')}
                      className="min-h-[40px] rounded-lg border border-slate-200 bg-white hover:bg-emerald-50 text-xs font-semibold text-slate-800 cursor-pointer"
                    >
                      Поиграть
                    </button>
                    <button
                      type="button"
                      onClick={() => onInteractPet(pet.id, 'vet')}
                      className="min-h-[40px] rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
                    >
                      Ветеринар ($300)
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-600">Приют и зоомагазин</div>
            {state.age < 10 ? (
              <p className="text-sm text-slate-500 py-4 text-center">
                Завести собственного питомца можно с 10 лет.
              </p>
            ) : (
              PET_CATALOG.map((item) => {
                const canAfford = state.money >= item.price && livingPets.length < 3;
                return (
                  <div
                    key={item.species}
                    className="p-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <PawPrint className="w-4 h-4 text-amber-600 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900 truncate">
                          {item.speciesName}
                        </div>
                        <div className="text-xs text-slate-500 font-mono-num">
                          {formatMoney(item.price)} · Уход {formatMoney(item.upkeep)}/год
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onAdoptPet(item.species)}
                      className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold shrink-0 ${
                        canAfford
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      Взять
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {subTab === 'social' && (
        <div className="space-y-3">
          {state.age < 13 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              Вести собственный блог можно с 13 лет.
            </p>
          ) : !state.social?.active ? (
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3 text-center">
              <Megaphone className="w-8 h-8 text-emerald-700 mx-auto" />
              <div>
                <div className="text-sm font-bold text-slate-900">Создайте свой канал</div>
                <p className="text-xs text-slate-600 mt-1">
                  Публикуйте ролики, набирайте подписчиков, зарабатывайте на рекламе и станьте знаменитостью.
                </p>
              </div>
              <button
                type="button"
                onClick={onStartBlog}
                className="w-full min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
              >
                Завести блог бесплатно
              </button>
            </div>
          ) : (
            <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-4">
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[11px] font-semibold text-slate-500">Подписчики</div>
                  <div className="font-mono-num text-base font-bold text-slate-900 mt-0.5">
                    {state.social.followers.toLocaleString('ru-RU')}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[11px] font-semibold text-slate-500">Слава</div>
                  <div className="font-mono-num text-base font-bold text-amber-600 mt-0.5">
                    {state.social.fame}%
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onPostBlog}
                className="w-full min-h-[48px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Megaphone className="w-4 h-4" />
                <span>Выпустить новый ролик</span>
              </button>

              <p className="text-xs text-slate-500 text-center">
                При аудитории от 5 000 подписчиков посты и каждый год приносят рекламный доход.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
