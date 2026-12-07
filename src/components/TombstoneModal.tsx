import { RotateCcw } from 'lucide-react';
import { formatMoney, getAgeWord } from '../sim/engine';
import type { TombstoneRecord } from '../sim/types';

interface TombstoneModalProps {
  record: TombstoneRecord;
  onStartNewLife: () => void;
  onReturnTitle: () => void;
}

export function TombstoneModal({
  record,
  onStartNewLife,
  onReturnTitle,
}: TombstoneModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="obituary-title"
      className="fixed inset-0 z-50 bg-slate-900/55 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
        <div className="text-center space-y-2">
          <div className="text-xs font-semibold text-slate-500">
            Жизненный путь завершён · {record.city}, {record.countryName}
          </div>
          <h2 id="obituary-title" className="font-display text-3xl font-bold text-slate-900">
            {record.fullName}
          </h2>
          <p className="text-sm text-slate-600">
            Прожито: <span className="font-semibold text-slate-900">{getAgeWord(record.age)}</span> · Причина: {record.causeOfDeath}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center">
          <div>
            <div className="text-[11px] font-semibold text-slate-500">Состояние</div>
            <div className="font-mono-num text-sm sm:text-base font-bold text-emerald-700 mt-1">
              {formatMoney(record.netWorth)}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-semibold text-slate-500">Лента судьбы</div>
            <div className="text-sm sm:text-base font-bold text-slate-900 mt-1">
              {record.ribbon}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-semibold text-slate-500">Возраст</div>
            <div className="font-mono-num text-sm sm:text-base font-bold text-slate-900 mt-1">
              {record.age}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm text-slate-700 leading-relaxed">{record.ribbonDescription}</p>
          <ul className="space-y-1 text-xs text-slate-600 pt-1">
            {record.highlights.map((h, i) => (
              <li key={i}>· {h}</li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
          <button
            type="button"
            data-start="true"
            onClick={onStartNewLife}
            className="flex-1 min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Начать новую жизнь</span>
          </button>
          <button
            type="button"
            onClick={onReturnTitle}
            className="min-h-[48px] px-5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm transition-colors cursor-pointer"
          >
            В главное меню
          </button>
        </div>
      </div>
    </div>
  );
}
