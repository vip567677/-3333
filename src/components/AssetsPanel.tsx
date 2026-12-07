import { useState } from 'react';
import { Home, Car, LineChart } from 'lucide-react';
import { ASSET_CATALOG, INVESTMENT_PRODUCTS } from '../sim/data';
import { formatMoney } from '../sim/engine';
import type { LifeState } from '../sim/types';

interface AssetsPanelProps {
  state: LifeState;
  onBuyAsset: (catalogId: string) => void;
  onSellAsset: (uid: string) => void;
  onInvest: (productId: string, amount: number) => void;
  onWithdrawInvestment: (productId: string) => void;
}

export function AssetsPanel({
  state,
  onBuyAsset,
  onSellAsset,
  onInvest,
  onWithdrawInvestment,
}: AssetsPanelProps) {
  const [subTab, setSubTab] = useState<'owned' | 'shop' | 'invest'>('owned');

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl">
        <button
          type="button"
          onClick={() => setSubTab('owned')}
          className={`h-9 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            subTab === 'owned'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Моё ({state.assets.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('shop')}
          className={`h-9 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            subTab === 'shop'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Рынок
        </button>
        <button
          type="button"
          onClick={() => setSubTab('invest')}
          className={`h-9 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            subTab === 'invest'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Инвестиции
        </button>
      </div>

      {subTab === 'owned' && (
        <div className="space-y-2.5 max-h-[420px] overflow-y-auto chronicle-scroll pr-1">
          {state.assets.length === 0 && state.investments.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              У вас пока нет недвижимости, транспорта или инвестиций.
            </p>
          ) : (
            <>
              {state.assets.map((asset) => (
                <div
                  key={asset.uid}
                  className="p-3.5 rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {asset.category === 'property' ? (
                      <Home className="w-4 h-4 text-slate-600 shrink-0" />
                    ) : (
                      <Car className="w-4 h-4 text-slate-600 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 truncate">{asset.name}</div>
                      <div className="text-xs text-slate-500 font-mono-num">
                        Цена: {formatMoney(asset.currentValue)} · Содержание {formatMoney(asset.upkeep)}/год
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSellAsset(asset.uid)}
                    className="min-h-[40px] px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-800 shrink-0 cursor-pointer"
                  >
                    Продать
                  </button>
                </div>
              ))}

              {state.investments.map((inv) => {
                const delta = inv.currentValue - inv.investedAmount;
                return (
                  <div
                    key={inv.productId}
                    className="p-3.5 rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <LineChart className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900 truncate">
                          {inv.name} ({inv.ticker})
                        </div>
                        <div className="text-xs text-slate-500 font-mono-num">
                          Стоимость: {formatMoney(inv.currentValue)} ({delta >= 0 ? '+' : ''}
                          {formatMoney(delta)})
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onWithdrawInvestment(inv.productId)}
                      className="min-h-[40px] px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-800 shrink-0 cursor-pointer"
                    >
                      Вывести
                    </button>
                  </div>
                );
              })}
            </>
          )}
        </div>
      )}

      {subTab === 'shop' && (
        <div className="space-y-2.5 max-h-[420px] overflow-y-auto chronicle-scroll pr-1">
          {state.age < 18 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              Покупка автомобилей и недвижимости доступна с 18 лет.
            </p>
          ) : (
            ASSET_CATALOG.map((item) => {
              const canAfford = state.money >= item.price && state.prisonYearsLeft === 0;
              return (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 truncate">{item.name}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{item.description}</div>
                    <div className="text-xs font-mono-num font-semibold text-slate-700 mt-1">
                      {formatMoney(item.price)} · +{item.happinessBonus} к счастью
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => onBuyAsset(item.id)}
                    className={`min-h-[44px] px-3.5 rounded-xl text-xs font-semibold shrink-0 whitespace-nowrap transition-colors ${
                      canAfford
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer'
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    Купить
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}

      {subTab === 'invest' && (
        <div className="space-y-2.5 max-h-[420px] overflow-y-auto chronicle-scroll pr-1">
          {state.age < 18 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              Биржа и инвестиции открываются с 18 лет.
            </p>
          ) : (
            INVESTMENT_PRODUCTS.map((prod) => {
              const existing = state.investments.find((i) => i.productId === prod.id);
              return (
                <div
                  key={prod.id}
                  className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2.5"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {prod.name} · {prod.ticker}
                      </span>
                      {existing && (
                        <span className="font-mono-num text-xs font-bold text-emerald-700">
                          {formatMoney(existing.currentValue)}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{prod.description}</p>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[1000, 5000, 20000].map((amt) => {
                      const canAfford = state.money >= amt && state.prisonYearsLeft === 0;
                      return (
                        <button
                          key={amt}
                          type="button"
                          disabled={!canAfford}
                          onClick={() => onInvest(prod.id, amt)}
                          className={`min-h-[40px] rounded-lg text-xs font-mono-num font-semibold transition-colors ${
                            canAfford
                              ? 'bg-slate-900 hover:bg-slate-800 text-white cursor-pointer'
                              : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          +{formatMoney(amt)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
