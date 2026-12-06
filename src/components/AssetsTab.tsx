import React, { useState } from 'react';
import { Banknote, Building, Car, Gem, Landmark, TrendingUp } from 'lucide-react';
import { LUXURY_CATALOG, MUSEUM_AUCTION_ITEMS, PROPERTY_CATALOG, VEHICLE_CATALOG } from '../engine/worldData';
import { GameState } from '../types/game';

interface AssetsTabProps {
  state: GameState;
  onTradeAsset: (assetId: string, sharesDelta: number) => void;
  onBuyProperty: (idx: number, mortgage: boolean) => void;
  onSellProperty: (propId: string) => void;
  onToggleRent: (propId: string) => void;
  onBuyVehicle: (idx: number) => void;
  onSellVehicle: (vehId: string) => void;
  onBuyLuxuryItem: (idx: number) => void;
  onSellLuxuryItem: (itemId: string) => void;
  onBidArtifact: (idx: number) => void;
  onToggleCpa: () => void;
  onToggleAiBot: () => void;
  onToggleInsurance: (kind: 'health' | 'life') => void;
  onRepayDebt: (kind: 'student' | 'personal' | 'credit_card') => void;
  onTakeLoan: (amount: number) => void;
  onContribute401k: (amount: number) => void;
  onRenovateProperty: (propId: string) => void;
  onRepairVehicle: (vehId: string) => void;
  onSetWill: (beneficiary: GameState['finance']['willBeneficiary']) => void;
}

export const AssetsTab: React.FC<AssetsTabProps> = ({
  state,
  onTradeAsset,
  onBuyProperty,
  onSellProperty,
  onToggleRent,
  onBuyVehicle,
  onSellVehicle,
  onBuyLuxuryItem,
  onSellLuxuryItem,
  onBidArtifact,
  onToggleCpa,
  onToggleAiBot,
  onToggleInsurance,
  onRepayDebt,
  onTakeLoan,
  onContribute401k,
  onRenovateProperty,
  onRepairVehicle,
  onSetWill,
}) => {
  const [subTab, setSubTab] = useState<'invest' | 'banking' | 'property' | 'museum'>('invest');

  const portfolioValue = state.portfolio.reduce((s, p) => s + p.shares * p.currentPrice, 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl">
        {[
          { id: 'invest', label: 'Investor', icon: TrendingUp },
          { id: 'banking', label: 'Bank & Tax', icon: Banknote },
          { id: 'property', label: 'Real Estate', icon: Building },
          { id: 'museum', label: 'Fleet & Museum', icon: Landmark },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id as typeof subTab)}
              className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {subTab === 'invest' && (
        <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold">Investor Portfolio</h3>
              <p className="text-xs text-[var(--text-muted)]">
                Total Market Value: <span className="font-mono-tabular font-bold text-[var(--text-primary)]">${Math.round(portfolioValue).toLocaleString()}</span> · Market Cycle: {state.world.cycle}
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleAiBot}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                state.finance.aiTradingBotActive
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]'
                  : 'bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)]'
              }`}
            >
              AI Trading Bot: {state.finance.aiTradingBotActive ? 'Running' : 'Off'}
            </button>
          </div>

          <div className="divide-y divide-[var(--border-hairline)]">
            {state.portfolio.map((pos) => {
              const pnlPct =
                pos.shares > 0 && pos.avgCost > 0
                  ? Math.round(((pos.currentPrice - pos.avgCost) / pos.avgCost) * 100)
                  : null;
              return (
              <div key={pos.assetId} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-bold">
                    {pos.symbol} · {pos.name}
                  </div>
                  <div className="text-xs text-[var(--text-muted)] font-mono-tabular">
                    {pos.category} · Price ${pos.currentPrice.toLocaleString()} · Owned {pos.shares} (${Math.round(pos.shares * pos.currentPrice).toLocaleString()})
                    {pnlPct !== null && (
                      <span className={pnlPct >= 0 ? ' text-emerald-600 dark:text-emerald-400 font-semibold' : ' text-rose-600 dark:text-rose-400 font-semibold'}>
                        {' '}· {pnlPct >= 0 ? `+${pnlPct}%` : `${pnlPct}%`}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={state.finance.cash < pos.currentPrice}
                    onClick={() => onTradeAsset(pos.assetId, 1)}
                    className="min-h-[36px] px-3 rounded-lg text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-primary-fg)] disabled:opacity-40 cursor-pointer"
                  >
                    Buy 1
                  </button>
                  <button
                    type="button"
                    disabled={state.finance.cash < pos.currentPrice * 10}
                    onClick={() => onTradeAsset(pos.assetId, 10)}
                    className="min-h-[36px] px-3 rounded-lg text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-primary-fg)] disabled:opacity-40 cursor-pointer"
                  >
                    Buy 10
                  </button>
                  <button
                    type="button"
                    disabled={pos.shares < 1}
                    onClick={() => onTradeAsset(pos.assetId, -pos.shares)}
                    className="min-h-[36px] px-3 rounded-lg text-xs font-semibold border border-[var(--border-hairline)] hover:bg-[var(--bg-subtle)] disabled:opacity-40 cursor-pointer"
                  >
                    Sell All
                  </button>
                </div>
              </div>
              );
            })}
          </div>
        </div>
      )}

      {subTab === 'banking' && (
        <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-5 space-y-4">
          <h3 className="text-base font-bold">Banking, Credit Score &amp; Taxes</h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[var(--bg-subtle)] p-4 rounded-xl">
            <div>
              <div className="text-xs text-[var(--text-muted)]">Credit Score</div>
              <div className="text-lg font-bold font-mono-tabular">{state.finance.creditScore} / 850</div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)]">401(k) Retirement</div>
              <div className="text-lg font-bold font-mono-tabular">${state.finance.retirement401k.toLocaleString()}</div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)]">Tax Paid Last Yr</div>
              <div className="text-lg font-bold font-mono-tabular">${state.finance.taxPaidLastYear.toLocaleString()}</div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)]">Total Debt</div>
              <div className="text-lg font-bold font-mono-tabular">
                ${(state.education.studentDebt + state.finance.personalLoanDebt + state.finance.creditCardBalance).toLocaleString()}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              disabled={state.education.studentDebt <= 0 || state.finance.cash <= 0}
              onClick={() => onRepayDebt('student')}
              className="p-3 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-45 cursor-pointer"
            >
              <div className="text-xs font-bold">Pay Student Debt</div>
              <div className="text-[11px] font-mono-tabular text-[var(--text-muted)]">
                Owed: ${state.education.studentDebt.toLocaleString()}
              </div>
            </button>
            <button
              type="button"
              disabled={state.finance.personalLoanDebt <= 0 || state.finance.cash <= 0}
              onClick={() => onRepayDebt('personal')}
              className="p-3 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-45 cursor-pointer"
            >
              <div className="text-xs font-bold">Pay Personal Loan</div>
              <div className="text-[11px] font-mono-tabular text-[var(--text-muted)]">
                Owed: ${state.finance.personalLoanDebt.toLocaleString()}
              </div>
            </button>
            <button
              type="button"
              disabled={state.age < 18 || state.finance.cash < 2000}
              onClick={() => onContribute401k(2000)}
              className="p-3 rounded-xl border border-[var(--border-hairline)] text-left hover:bg-[var(--bg-subtle)] disabled:opacity-45 cursor-pointer"
            >
              <div className="text-xs font-bold">Contribute $2k to 401(k)</div>
              <div className="text-[11px] text-[var(--text-muted)]">Compounds +7%/yr</div>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[var(--bg-subtle)] text-xs">
            <span>Need liquidity? Borrow $10,000 personal loan (8% origination, 580+ credit).</span>
            <button
              type="button"
              disabled={state.age < 18 || state.finance.creditScore < 580}
              onClick={() => onTakeLoan(10000)}
              className="px-3.5 py-2 rounded-lg font-semibold bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:bg-[var(--bg-hover)] disabled:opacity-45 cursor-pointer"
            >
              Borrow $10,000
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={onToggleCpa}
              className={`p-3.5 rounded-xl border text-left cursor-pointer ${
                state.finance.cpaHired ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]' : 'border-[var(--border-hairline)]'
              }`}
            >
              <div className="text-sm font-bold">CPA Tax Strategist</div>
              <div className="text-xs text-[var(--text-muted)] mt-0.5">
                {state.finance.cpaHired ? 'Hired (-5% legal tax optimization)' : 'Hire to legally trim effective taxes'}
              </div>
            </button>

            <button
              type="button"
              onClick={() => onToggleInsurance('health')}
              className={`p-3.5 rounded-xl border text-left cursor-pointer ${
                state.finance.insuranceHealth ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]' : 'border-[var(--border-hairline)]'
              }`}
            >
              <div className="text-sm font-bold">Health Insurance</div>
              <div className="text-xs text-[var(--text-muted)] mt-0.5">
                {state.finance.insuranceHealth ? 'Covered ($40 copays)' : 'Uninsured ($450 visits)'}
              </div>
            </button>

            <button
              type="button"
              onClick={() => onToggleInsurance('life')}
              className={`p-3.5 rounded-xl border text-left cursor-pointer ${
                state.finance.insuranceLife ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]' : 'border-[var(--border-hairline)]'
              }`}
            >
              <div className="text-sm font-bold">Term Life Policy</div>
              <div className="text-xs text-[var(--text-muted)] mt-0.5">
                {state.finance.insuranceLife ? 'Active for Dynasty Heirs' : 'Enable estate protection'}
              </div>
            </button>
          </div>
          <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold">Last Will &amp; Testament</div>
              <div className="text-[11px] text-[var(--text-muted)]">Choose who inherits your estate</div>
            </div>
            <select
              value={state.finance.willBeneficiary}
              onChange={(e) => onSetWill(e.target.value as GameState['finance']['willBeneficiary'])}
              aria-label="Will beneficiary"
              className="px-3 py-2 rounded-xl text-xs bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
            >
              <option value="Children Split">Children Split</option>
              <option value="Spouse">Spouse</option>
              <option value="Heir Trust (College Required)">Heir Trust (College Required)</option>
              <option value="Charity">Charity</option>
            </select>
          </div>
        </div>
      )}

      {subTab === 'property' && (
        <div className="space-y-4">
          {state.properties.length > 0 && (
            <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-5 space-y-3">
              <h3 className="text-base font-bold">Owned Portfolio &amp; Landlord Manager</h3>
              <div className="space-y-2.5">
                {state.properties.map((p) => {
                  const estNet = p.value - p.mortgageRemaining - Math.round(p.value * 0.05);
                  return (
                    <div key={p.id} className="p-3.5 rounded-xl border border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="text-sm font-bold">{p.name} ({p.type})</div>
                        <div className="text-xs text-[var(--text-muted)] font-mono-tabular">
                          Value ${p.value.toLocaleString()} · Cond {p.condition}% · Mortgage ${p.mortgageRemaining.toLocaleString()} · Rent ${p.monthlyRent}/mo
                          {p.rentedOut && p.tenantName ? ` · Tenant: ${p.tenantName}` : ''}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={state.finance.cash < Math.max(2500, Math.round(p.value * 0.08))}
                          onClick={() => onRenovateProperty(p.id)}
                          className="px-3 py-2 rounded-lg text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] disabled:opacity-40 cursor-pointer"
                        >
                          Renovate (${Math.max(2500, Math.round(p.value * 0.08)).toLocaleString()})
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleRent(p.id)}
                          className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] cursor-pointer"
                        >
                          {p.rentedOut ? 'Vacate' : 'Lease'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onSellProperty(p.id)}
                          className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-[var(--border-hairline)] hover:bg-rose-500/10 cursor-pointer"
                        >
                          Sell (~${estNet.toLocaleString()})
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-5 space-y-3">
            <h3 className="text-base font-bold">Real Estate Brokerage</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {PROPERTY_CATALOG.map((prop, idx) => {
                const down = Math.round(prop.value * 0.2);
                return (
                  <div key={prop.name} className="p-3.5 rounded-xl border border-[var(--border-hairline)] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold">{prop.name}</span>
                      <span className="text-xs font-mono-tabular font-semibold">${prop.value.toLocaleString()}</span>
                    </div>
                    <div className="text-xs text-[var(--text-muted)]">
                      {prop.type} · Est. Rent ${prop.monthlyRent.toLocaleString()}/mo
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={state.finance.cash < down || state.finance.creditScore < 600}
                        onClick={() => onBuyProperty(idx, true)}
                        className="flex-1 min-h-[36px] rounded-lg text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] disabled:opacity-40 cursor-pointer"
                      >
                        Mortgage (${down.toLocaleString()} down)
                      </button>
                      <button
                        type="button"
                        disabled={state.finance.cash < prop.value}
                        onClick={() => onBuyProperty(idx, false)}
                        className="min-h-[36px] px-3 rounded-lg text-xs font-semibold bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] disabled:opacity-40 cursor-pointer"
                      >
                        Cash
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {subTab === 'museum' && (
        <div className="space-y-4">
          {state.vehicles.length > 0 && (
            <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-5 space-y-3">
              <h3 className="text-base font-bold">Owned Garage &amp; Fleet</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {state.vehicles.map((v) => (
                  <div key={v.id} className="p-3.5 rounded-xl border border-[var(--border-hairline)] flex items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold">{v.name}</div>
                      <div className="text-xs text-[var(--text-muted)] font-mono-tabular">
                        Value ${v.value.toLocaleString()} · Cond {v.condition}% · Bought {v.yearBought}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={v.condition >= 100 || state.finance.cash < Math.max(400, Math.round(v.value * 0.1))}
                        onClick={() => onRepairVehicle(v.id)}
                        className="px-2.5 py-2 rounded-lg text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] disabled:opacity-40 cursor-pointer"
                      >
                        Repair
                      </button>
                      <button
                        type="button"
                        onClick={() => onSellVehicle(v.id)}
                        className="px-3 py-2 rounded-lg text-xs font-semibold border border-[var(--border-hairline)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                      >
                        Sell (${Math.round(v.value * 0.9).toLocaleString()})
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Car className="w-4 h-4 text-[var(--accent-primary)]" />
              <h3 className="text-base font-bold">Vehicles, Yachts &amp; Jets ({state.vehicles.length} owned)</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {VEHICLE_CATALOG.map((v, idx) => (
                <div key={v.name} className="p-3.5 rounded-xl border border-[var(--border-hairline)] flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold">{v.name}</div>
                    <div className="text-xs text-[var(--text-muted)] font-mono-tabular">{v.category} · ${v.value.toLocaleString()}</div>
                  </div>
                  <button
                    type="button"
                    disabled={state.finance.cash < v.value}
                    onClick={() => onBuyVehicle(idx)}
                    className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-primary-fg)] disabled:opacity-40 cursor-pointer"
                  >
                    Buy
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Gem className="w-4 h-4 text-amber-500" />
              <h3 className="text-base font-bold">Luxury Goods &amp; Collectibles ({(state.luxuryItems ?? []).length} owned)</h3>
            </div>

            {(state.luxuryItems ?? []).length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pb-2 border-b border-[var(--border-hairline)]">
                {(state.luxuryItems ?? []).map((item) => (
                  <div key={item.id} className="p-3 rounded-xl bg-[var(--bg-subtle)] flex items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold">{item.name}</div>
                      <div className="text-[11px] font-mono-tabular text-[var(--text-muted)]">
                        {item.category} · Value ${item.value.toLocaleString()}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSellLuxuryItem(item.id)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:bg-[var(--bg-hover)] cursor-pointer"
                    >
                      Sell (${Math.round(item.value * 0.85).toLocaleString()})
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {LUXURY_CATALOG.map((item, idx) => (
                <div key={item.name} className="p-3.5 rounded-xl border border-[var(--border-hairline)] flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold">{item.name}</div>
                    <div className="text-xs text-[var(--text-muted)] font-mono-tabular">{item.category} · ${item.value.toLocaleString()}</div>
                  </div>
                  <button
                    type="button"
                    disabled={state.finance.cash < item.value}
                    onClick={() => onBuyLuxuryItem(idx)}
                    className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-primary-fg)] disabled:opacity-40 cursor-pointer"
                  >
                    Buy
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-5 space-y-3">
            <h3 className="text-base font-bold">Black Market Auctions &amp; Personal Museum ({state.museum.length} exhibits)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {MUSEUM_AUCTION_ITEMS.map((item, idx) => (
                <div key={item.name} className="p-3.5 rounded-xl border border-[var(--border-hairline)] flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold">{item.name}</div>
                    <div className="text-xs text-[var(--text-muted)] font-mono-tabular">
                      {item.era} · {item.authenticity} · ${item.value.toLocaleString()}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={state.finance.cash < item.value}
                    onClick={() => onBidArtifact(idx)}
                    className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[var(--bg-subtle)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-primary-fg)] disabled:opacity-40 cursor-pointer"
                  >
                    Acquire
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
