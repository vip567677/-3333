import { useState } from 'react';
import { Heart, MessageCircle, Gift, Sparkles, UserPlus, Baby, ArrowLeft } from 'lucide-react';
import type { RelationshipActionType } from '../sim/engine';
import { getAgeWord } from '../sim/engine';
import type { LifeState, Relationship } from '../sim/types';

interface RelationshipsPanelProps {
  state: LifeState;
  onFindPartner: () => void;
  onInteract: (personId: string, action: RelationshipActionType) => void;
}

const ROLE_LABELS: Record<Relationship['role'], string> = {
  mother: 'Мама',
  father: 'Папа',
  sibling: 'Брат / Сестра',
  partner: 'Пара',
  spouse: 'Супруг(а)',
  friend: 'Друг',
  child: 'Ребёнок',
};

export function RelationshipsPanel({
  state,
  onFindPartner,
  onInteract,
}: RelationshipsPanelProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = state.relationships.find((r) => r.id === selectedId) ?? null;

  const hasPartner = state.relationships.some(
    (r) => (r.role === 'partner' || r.role === 'spouse') && r.isAlive,
  );

  if (selected) {
    const isPartnerOrSpouse = selected.role === 'partner' || selected.role === 'spouse';
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setSelectedId(null)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 min-h-[36px] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Все близкие</span>
        </button>

        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900">{selected.name}</h3>
            <span className="font-mono-num text-xs font-bold text-emerald-700">
              {selected.relationship}%
            </span>
          </div>
          <div className="text-xs text-slate-500 mt-0.5">
            {ROLE_LABELS[selected.role]} · {getAgeWord(selected.age)} · {selected.occupation}
          </div>
          <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden mt-3">
            <div
              className={`h-full rounded-full transition-all ${
                selected.relationship >= 60
                  ? 'bg-emerald-600'
                  : selected.relationship >= 35
                    ? 'bg-amber-500'
                    : 'bg-rose-600'
              }`}
              style={{ width: `${selected.relationship}%` }}
            />
          </div>
        </div>

        {!selected.isAlive ? (
          <p className="text-sm text-slate-500 text-center py-4">
            Светлая память. Взаимодействие больше недоступно.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onInteract(selected.id, 'talk')}
              className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Поговорить</span>
            </button>
            <button
              type="button"
              onClick={() => onInteract(selected.id, 'compliment')}
              className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Комплимент</span>
            </button>
            <button
              type="button"
              onClick={() => onInteract(selected.id, 'spend_time')}
              className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Провести время</span>
            </button>
            <button
              type="button"
              onClick={() => onInteract(selected.id, 'gift')}
              className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Gift className="w-3.5 h-3.5" />
              <span>Подарок ($350)</span>
            </button>
            {(selected.role === 'mother' ||
              selected.role === 'father' ||
              isPartnerOrSpouse) && (
              <button
                type="button"
                onClick={() => onInteract(selected.id, 'ask_money')}
                className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Попросить денег</span>
              </button>
            )}
            {selected.role === 'partner' && state.age >= 18 && (
              <button
                type="button"
                onClick={() => onInteract(selected.id, 'propose')}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Heart className="w-3.5 h-3.5" />
                <span>Пожениться</span>
              </button>
            )}
            {isPartnerOrSpouse && state.age >= 18 && (
              <button
                type="button"
                onClick={() => onInteract(selected.id, 'have_child')}
                className="min-h-[44px] px-3 py-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-xs font-semibold text-emerald-900 inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Baby className="w-3.5 h-3.5" />
                <span>Завести ребёнка</span>
              </button>
            )}
            {isPartnerOrSpouse && (
              <button
                type="button"
                onClick={() => {
                  onInteract(selected.id, 'break_up');
                  setSelectedId(null);
                }}
                className="min-h-[44px] px-3 py-2 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-xs font-semibold text-rose-700 inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>{selected.role === 'spouse' ? 'Развестись' : 'Расстаться'}</span>
              </button>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {state.age >= 16 && !hasPartner && state.prisonYearsLeft === 0 && (
        <button
          type="button"
          onClick={onFindPartner}
          className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>Найти пару / Сходить на свидание</span>
        </button>
      )}

      <div className="space-y-2 max-h-[400px] overflow-y-auto chronicle-scroll pr-1">
        {state.relationships.map((person) => (
          <button
            key={person.id}
            type="button"
            onClick={() => setSelectedId(person.id)}
            className="w-full min-h-[56px] p-3 rounded-xl border border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer"
          >
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-900 truncate">
                {person.name} {!person.isAlive ? '(умер)' : ''}
              </div>
              <div className="text-xs text-slate-500">
                {ROLE_LABELS[person.role]} · {getAgeWord(person.age)}
              </div>
            </div>
            <div className="w-24 shrink-0 text-right">
              <div className="font-mono-num text-xs font-bold text-slate-700 mb-1">
                {person.isAlive ? `${person.relationship}%` : '—'}
              </div>
              <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    !person.isAlive
                      ? 'bg-slate-300'
                      : person.relationship >= 60
                        ? 'bg-emerald-600'
                        : person.relationship >= 35
                          ? 'bg-amber-500'
                          : 'bg-rose-600'
                  }`}
                  style={{ width: `${person.isAlive ? person.relationship : 0}%` }}
                />
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
