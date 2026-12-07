import { Heart, Smile, Brain, Sparkles } from 'lucide-react';
import type { Stats } from '../sim/types';

interface StatMetersProps {
  stats: Stats;
  compact?: boolean;
}

function getStatDescriptor(value: number): { label: string; textColor: string; barBg: string } {
  if (value >= 75) {
    return { label: 'Отлично', textColor: 'text-emerald-700', barBg: 'bg-emerald-600' };
  }
  if (value >= 45) {
    return { label: 'Норма', textColor: 'text-sky-700', barBg: 'bg-sky-600' };
  }
  if (value >= 25) {
    return { label: 'Низкий', textColor: 'text-amber-700', barBg: 'bg-amber-500' };
  }
  return { label: 'Критично', textColor: 'text-rose-700', barBg: 'bg-rose-600' };
}

export function StatMeters({ stats, compact = false }: StatMetersProps) {
  const rows: Array<{ key: keyof Stats; label: string; value: number; icon: typeof Heart }> = [
    { key: 'health', label: 'Здоровье', value: stats.health, icon: Heart },
    { key: 'happiness', label: 'Счастье', value: stats.happiness, icon: Smile },
    { key: 'smarts', label: 'Интеллект', value: stats.smarts, icon: Brain },
    { key: 'looks', label: 'Внешность', value: stats.looks, icon: Sparkles },
  ];

  return (
    <div className={compact ? 'grid grid-cols-2 gap-x-4 gap-y-2.5' : 'space-y-3'}>
      {rows.map((row) => {
        const desc = getStatDescriptor(row.value);
        const Icon = row.icon;

        return (
          <div key={row.key}>
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-1.5">
                <Icon className={`w-3.5 h-3.5 ${desc.textColor} shrink-0`} />
                <span className="text-xs font-semibold text-slate-700">{row.label}</span>
              </div>
              <div className="flex items-baseline gap-1.5">
                {!compact && (
                  <span className={`text-[11px] font-medium ${desc.textColor}`}>{desc.label}</span>
                )}
                <span className="font-mono-num text-xs font-bold text-slate-900">
                  {row.value}%
                </span>
              </div>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ease-out ${desc.barBg}`}
                style={{ width: `${row.value}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
