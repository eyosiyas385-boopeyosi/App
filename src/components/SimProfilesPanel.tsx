import React, { useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { formatDataAmount } from '../data/defaults';
import { BankProfile, DialerPreferences, SimProfile, SimSlot } from '../types/dialer';

interface SimProfilesPanelProps {
  simProfiles: Record<SimSlot, SimProfile>;
  bankProfile: BankProfile;
  preferences: DialerPreferences;
  onUpdateSim: (slot: SimSlot, updated: SimProfile) => void;
  onUpdateBank: (updated: BankProfile) => void;
  onUpdatePreferences: (prefs: DialerPreferences) => void;
  onResetDefaults: () => void;
}

export const SimProfilesPanel: React.FC<SimProfilesPanelProps> = ({
  simProfiles,
  bankProfile,
  preferences,
  onUpdateSim,
  onUpdateBank,
  onUpdatePreferences,
  onResetDefaults,
}) => {
  const [drafts, setDrafts] = useState<Record<SimSlot, SimProfile>>(simProfiles);
  const [bankDraft, setBankDraft] = useState<BankProfile>(bankProfile);
  const [savedSlot, setSavedSlot] = useState<SimSlot | 'bank' | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  React.useEffect(() => {
    setDrafts(simProfiles);
  }, [simProfiles]);

  React.useEffect(() => {
    setBankDraft(bankProfile);
  }, [bankProfile]);

  const handleSaveSlot = (slot: SimSlot) => {
    onUpdateSim(slot, drafts[slot]);
    setSavedSlot(slot);
    window.setTimeout(() => setSavedSlot((cur) => (cur === slot ? null : cur)), 1400);
  };

  const handleSaveBank = () => {
    onUpdateBank(bankDraft);
    setSavedSlot('bank');
    window.setTimeout(() => setSavedSlot((cur) => (cur === 'bank' ? null : cur)), 1400);
  };

  return (
    <div className="space-y-5 pb-4">
      <div className="grid grid-cols-1 gap-4">
        {([1, 2] as SimSlot[]).map((slot) => {
          const sim = drafts[slot];
          return (
            <div
              key={slot}
              className="p-4 rounded-2xl bg-[#0e0e11] border border-white/[0.08] space-y-3"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    SIM {slot} · {sim.shortName}
                  </h3>
                  <p className="text-xs text-zinc-500 mt-0.5 tabular-nums">
                    {sim.balance.toFixed(2)} {sim.currency} · {formatDataAmount(sim.dataMb)} · {sim.smsCount} SMS
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleSaveSlot(slot)}
                  className="h-8 px-3 rounded-lg bg-[#20d15d] hover:bg-[#2ce06a] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  {savedSlot === slot ? 'Saved' : 'Save'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">
                    Short Name (Call Button)
                  </label>
                  <input
                    type="text"
                    value={sim.shortName}
                    onChange={(e) =>
                      setDrafts({
                        ...drafts,
                        [slot]: { ...sim, shortName: e.target.value },
                      })
                    }
                    className="w-full h-9 px-2.5 rounded-lg bg-[#16161a] text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#2b7fff]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Carrier Label</label>
                  <input
                    type="text"
                    value={sim.carrier}
                    onChange={(e) =>
                      setDrafts({
                        ...drafts,
                        [slot]: { ...sim, carrier: e.target.value },
                      })
                    }
                    className="w-full h-9 px-2.5 rounded-lg bg-[#16161a] text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#2b7fff]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={sim.phoneNumber}
                    onChange={(e) =>
                      setDrafts({
                        ...drafts,
                        [slot]: { ...sim, phoneNumber: e.target.value },
                      })
                    }
                    className="w-full h-9 px-2.5 rounded-lg bg-[#16161a] font-mono text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#2b7fff]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">
                    Airtime ({sim.currency})
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={sim.balance}
                    onChange={(e) =>
                      setDrafts({
                        ...drafts,
                        [slot]: { ...sim, balance: Number(e.target.value) || 0 },
                      })
                    }
                    className="w-full h-9 px-2.5 rounded-lg bg-[#16161a] font-mono text-xs text-white tabular-nums focus:outline-none focus:ring-1 focus:ring-[#2b7fff]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Data (MB)</label>
                  <input
                    type="number"
                    value={sim.dataMb}
                    onChange={(e) =>
                      setDrafts({
                        ...drafts,
                        [slot]: { ...sim, dataMb: Math.max(0, Number(e.target.value) || 0) },
                      })
                    }
                    className="w-full h-9 px-2.5 rounded-lg bg-[#16161a] font-mono text-xs text-white tabular-nums focus:outline-none focus:ring-1 focus:ring-[#2b7fff]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">SMS Count</label>
                  <input
                    type="number"
                    value={sim.smsCount}
                    onChange={(e) =>
                      setDrafts({
                        ...drafts,
                        [slot]: { ...sim, smsCount: Math.max(0, Number(e.target.value) || 0) },
                      })
                    }
                    className="w-full h-9 px-2.5 rounded-lg bg-[#16161a] font-mono text-xs text-white tabular-nums focus:outline-none focus:ring-1 focus:ring-[#2b7fff]"
                  />
                </div>
              </div>
            </div>
          );
        })}

        {/* Simulated CBE Banking Profile (*889#) */}
        <div className="p-4 rounded-2xl bg-[#0e0e11] border border-white/[0.08] space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">
                CBE Banking Simulation (*889#)
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5 tabular-nums">
                Main {bankDraft.balance.toFixed(2)} {bankDraft.currency} · Savings{' '}
                {bankDraft.savingsBalance.toFixed(2)} {bankDraft.currency}
              </p>
            </div>
            <button
              type="button"
              onClick={handleSaveBank}
              className="h-8 px-3 rounded-lg bg-[#2b7fff] hover:bg-[#4da3ff] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              {savedSlot === 'bank' ? 'Saved' : 'Save'}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="block text-[11px] text-zinc-400 mb-1">
                *889# Receiver Name (recipient only)
              </label>
              <input
                type="text"
                value={bankDraft.receiverName ?? ''}
                onChange={(e) =>
                  setBankDraft({ ...bankDraft, receiverName: e.target.value })
                }
                placeholder="Enter receiver full name"
                className="w-full h-9 px-2.5 rounded-lg bg-[#16161a] text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-[#2b7fff]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Account Number</label>
              <input
                type="text"
                value={bankDraft.accountNumber}
                onChange={(e) =>
                  setBankDraft({ ...bankDraft, accountNumber: e.target.value })
                }
                className="w-full h-9 px-2.5 rounded-lg bg-[#16161a] font-mono text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#2b7fff]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">
                Main Balance ({bankDraft.currency})
              </label>
              <input
                type="number"
                step="1"
                value={bankDraft.balance}
                onChange={(e) =>
                  setBankDraft({ ...bankDraft, balance: Number(e.target.value) || 0 })
                }
                className="w-full h-9 px-2.5 rounded-lg bg-[#16161a] font-mono text-xs text-white tabular-nums focus:outline-none focus:ring-1 focus:ring-[#2b7fff]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Savings Account</label>
              <input
                type="text"
                value={bankDraft.savingsAccount}
                onChange={(e) =>
                  setBankDraft({ ...bankDraft, savingsAccount: e.target.value })
                }
                className="w-full h-9 px-2.5 rounded-lg bg-[#16161a] font-mono text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#2b7fff]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">
                Savings Balance ({bankDraft.currency})
              </label>
              <input
                type="number"
                step="1"
                value={bankDraft.savingsBalance}
                onChange={(e) =>
                  setBankDraft({
                    ...bankDraft,
                    savingsBalance: Number(e.target.value) || 0,
                  })
                }
                className="w-full h-9 px-2.5 rounded-lg bg-[#16161a] font-mono text-xs text-white tabular-nums focus:outline-none focus:ring-1 focus:ring-[#2b7fff]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Preferences */}
      <div className="p-4 rounded-2xl bg-[#0e0e11] border border-white/[0.08] space-y-3">
        <h3 className="text-sm font-semibold text-white">Dialer Preferences</h3>
        <div className="divide-y divide-white/[0.06]">
          <label className="py-2.5 flex items-center justify-between cursor-pointer">
            <span className="text-xs text-zinc-300">Keypad DTMF tones</span>
            <input
              type="checkbox"
              checked={preferences.dtmfSound}
              onChange={(e) =>
                onUpdatePreferences({ ...preferences, dtmfSound: e.target.checked })
              }
              className="accent-[#20d15d] w-4 h-4"
            />
          </label>
          <label className="py-2.5 flex items-center justify-between cursor-pointer">
            <span className="text-xs text-zinc-300">Touch vibration feedback</span>
            <input
              type="checkbox"
              checked={preferences.vibrate}
              onChange={(e) =>
                onUpdatePreferences({ ...preferences, vibrate: e.target.checked })
              }
              className="accent-[#20d15d] w-4 h-4"
            />
          </label>
        </div>
      </div>

      {/* Reset Local Data */}
      <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
        <p className="text-xs text-zinc-500">
          Only voice calls are saved to Recents. All data is stored locally.
        </p>
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="h-8 px-3 rounded-lg text-xs font-medium text-zinc-400 hover:text-red-400 hover:bg-red-500/10 flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset defaults
          </button>
        ) : (
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                onResetDefaults();
                setConfirmReset(false);
              }}
              className="h-8 px-3 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold cursor-pointer"
            >
              Confirm reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="h-8 px-2.5 rounded-lg text-xs text-zinc-400 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
