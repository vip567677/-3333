import { useEffect } from 'react';
import {
  Baby,
  BookOpen,
  Briefcase,
  Coins,
  Heart,
  HeartPulse,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { LifeEvent } from '../sim/types';

interface EventCardProps {
  event: {
    id: string;
    title: string;
    description: string;
    category: LifeEvent['category'];
    choices: { id: string; label: string }[];
  };
  onChoose: (choiceId: string) => void;
}

const CATEGORY_META: Record<
  LifeEvent['category'],
  { label: string; icon: typeof Sparkles; accentBg: string; accentText: string }
> = {
  childhood: {
    label: 'Детство',
    icon: Baby,
    accentBg: 'bg-sky-100',
    accentText: 'text-sky-800',
  },
  school: {
    label: 'Школа',
    icon: BookOpen,
    accentBg: 'bg-indigo-100',
    accentText: 'text-indigo-800',
  },
  teen: {
    label: 'Юность',
    icon: Zap,
    accentBg: 'bg-amber-100',
    accentText: 'text-amber-800',
  },
  career: {
    label: 'Карьера',
    icon: Briefcase,
    accentBg: 'bg-emerald-100',
    accentText: 'text-emerald-800',
  },
  romance: {
    label: 'Отношения',
    icon: Heart,
    accentBg: 'bg-rose-100',
    accentText: 'text-rose-800',
  },
  health: {
    label: 'Здоровье',
    icon: HeartPulse,
    accentBg: 'bg-teal-100',
    accentText: 'text-teal-800',
  },
  finance: {
    label: 'Финансы',
    icon: Coins,
    accentBg: 'bg-amber-100',
    accentText: 'text-amber-900',
  },
  random: {
    label: 'Поворот судьбы',
    icon: Sparkles,
    accentBg: 'bg-slate-100',
    accentText: 'text-slate-800',
  },
};

export function EventCard({ event, onChoose }: EventCardProps) {
  const meta = CATEGORY_META[event.category];
  const Icon = meta.icon;

  // Allow fast 1 / 2 / 3 key choice selection
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const idx = parseInt(e.key, 10) - 1;
      if (idx >= 0 && idx < event.choices.length) {
        e.preventDefault();
        onChoose(event.choices[idx].id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [event.choices, onChoose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Событие: ${event.title}`}
      className="fixed inset-0 z-50 bg-slate-950/55 flex items-center justify-center p-4"
    >
      <section
        aria-label={`Событие: ${event.title}`}
        className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-6 shadow-2xl space-y-5"
      >
        <div className="flex items-start gap-3.5">
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${meta.accentBg} ${meta.accentText}`}
          >
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">
              {meta.label} · Ситуация
            </div>
            <h3 className="text-xl font-bold text-slate-900 mt-0.5">{event.title}</h3>
          </div>
        </div>

        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">{event.description}</p>

        <div className="space-y-2 pt-1">
          {event.choices.map((choice, idx) => (
            <button
              key={choice.id}
              type="button"
              onClick={() => onChoose(choice.id)}
              className="w-full min-h-[48px] px-4 py-3 text-left text-sm font-semibold text-slate-900 bg-slate-50 hover:bg-emerald-600 hover:text-white border border-slate-200 hover:border-emerald-600 rounded-xl transition-colors cursor-pointer flex items-center justify-between gap-3 group"
            >
              <span>{choice.label}</span>
              <span className="font-mono-num text-xs text-slate-400 group-hover:text-emerald-100 shrink-0">
                {idx + 1}
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
