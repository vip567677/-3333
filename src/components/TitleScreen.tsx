import { useState } from 'react';
import { BookOpen, Shuffle, Play } from 'lucide-react';
import { COUNTRIES } from '../sim/data';
import { formatMoney, getAgeWord } from '../sim/engine';
import type { Gender, NewLifeOptions, TombstoneRecord } from '../sim/types';

interface TitleScreenProps {
  onStart: (options: NewLifeOptions) => void;
  tombstones: TombstoneRecord[];
  onClearHistory: () => void;
}

export function TitleScreen({ onStart, tombstones, onClearHistory }: TitleScreenProps) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [gender, setGender] = useState<Gender | 'random'>('random');
  const [countryId, setCountryId] = useState<string>('ru');
  const [showArchive, setShowArchive] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStart({
      firstName: firstName.trim() || undefined,
      lastName: lastName.trim() || undefined,
      gender: gender === 'random' ? undefined : gender,
      countryId,
    });
  };

  const handleQuickRandom = () => {
    onStart({});
  };

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-slate-900 flex items-center justify-center px-4 py-8 lg:px-8">
      <div className="w-full max-w-6xl bg-white border border-slate-200 rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-sm">
        {/* Left column: Title lockup + Character builder */}
        <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-2.5 text-xs font-medium text-slate-500">
                <span>Симулятор судьбы</span>
                <span aria-hidden="true">·</span>
                <span>От рождения до легенды</span>
              </div>
              {tombstones.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowArchive((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 px-2.5 py-1.5 rounded-lg hover:bg-emerald-50 transition-colors cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{showArchive ? 'Создание героя' : `Архив (${tombstones.length})`}</span>
                </button>
              )}
            </div>

            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 text-balance mb-3">
              Хроника Жизни
            </h1>
            <p className="text-slate-600 text-base leading-relaxed max-w-md mb-8">
              Проживите целую жизнь год за годом: выбирайте образование, стройте карьеру, влюбляйтесь, рискуйте и оставьте свой след в истории.
            </p>

            {showArchive ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-slate-900">Прожитые жизни</h2>
                  <button
                    type="button"
                    onClick={onClearHistory}
                    className="text-xs font-medium text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
                  >
                    Очистить архив
                  </button>
                </div>
                <div className="max-h-72 overflow-y-auto chronicle-scroll space-y-2.5 pr-1">
                  {tombstones.map((t) => (
                    <div
                      key={t.id}
                      className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-semibold text-sm text-slate-900">{t.fullName}</span>
                        <span className="font-mono-num text-xs font-semibold text-emerald-700">
                          {formatMoney(t.netWorth)}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        {getAgeWord(t.age)} · {t.city}, {t.countryName} · {t.ribbon}
                      </div>
                      <div className="text-xs text-slate-600 mt-1">
                        {t.peakCareer} · Причина: {t.causeOfDeath}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="first-name-input"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Имя (необязательно)
                    </label>
                    <input
                      id="first-name-input"
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Случайное имя"
                      maxLength={24}
                      className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/60 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white transition-colors"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="last-name-input"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Фамилия (необязательно)
                    </label>
                    <input
                      id="last-name-input"
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Случайная фамилия"
                      maxLength={24}
                      className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/60 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <span className="block text-xs font-semibold text-slate-700 mb-1.5">Пол</span>
                    <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl">
                      {(
                        [
                          { id: 'random', label: 'Любой' },
                          { id: 'male', label: 'Муж' },
                          { id: 'female', label: 'Жен' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setGender(opt.id)}
                          className={`h-9 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            gender === opt.id
                              ? 'bg-white text-slate-900 shadow-sm'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="country-select"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Страна рождения
                    </label>
                    <select
                      id="country-select"
                      value={countryId}
                      onChange={(e) => setCountryId(e.target.value)}
                      className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50/60 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white transition-colors"
                    >
                      {COUNTRIES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="pt-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <button
                    type="submit"
                    data-start="true"
                    className="flex-1 h-12 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Начать новую жизнь</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleQuickRandom}
                    className="h-12 px-5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Shuffle className="w-4 h-4" />
                    <span>Случайный старт</span>
                  </button>
                </div>
              </form>
            )}
          </div>

          <p className="text-xs text-slate-400 mt-8">
            Нажмите Enter или Пробел для быстрого старта · Все события сохраняются в браузере
          </p>
        </div>

        {/* Right column: Editorial Key Art */}
        <div className="lg:col-span-6 bg-[#FBF9F4] border-t lg:border-t-0 lg:border-l border-slate-200 flex items-center justify-center p-6 lg:p-10">
          <div className="w-full max-w-lg">
            <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden border border-slate-200/80 bg-[#F8F5EE] flex items-center justify-center">
              <img
                src="/src/assets/images/title_life_journey_1796664884728.jpg"
                alt="Иллюстрация жизненного пути: дерево детства, первый автомобиль, дом, учёба и горизонт"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="mt-5 grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="font-mono-num text-lg font-bold text-slate-900">12</div>
                <div className="text-xs text-slate-500">Карьерных путей</div>
              </div>
              <div>
                <div className="font-mono-num text-lg font-bold text-slate-900">40+</div>
                <div className="text-xs text-slate-500">Сюжетных развилок</div>
              </div>
              <div>
                <div className="font-mono-num text-lg font-bold text-slate-900">6</div>
                <div className="text-xs text-slate-500">Стран мира</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
