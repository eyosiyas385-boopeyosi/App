import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, ChevronRight, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { BankProfile, DialerPreferences, SimProfile, SimSlot } from '../types/dialer';
import { RippleButton } from './RippleButton';

type SettingsPage =
  | 'root'
  | 'blocked'
  | 'identify'
  | 'sim'
  | 'sounds'
  | 'caller_id'
  | 'video'
  | 'advanced';

interface HiOsSettingsScreenProps {
  preferences: DialerPreferences;
  simProfiles: Record<SimSlot, SimProfile>;
  bankProfile: BankProfile;
  onUpdatePreferences: (prefs: DialerPreferences) => void;
  onUpdateSim: (slot: SimSlot, sim: SimProfile) => void;
  onUpdateBank: (bank: BankProfile) => void;
  onOpenStudio: (tab: 'menus' | 'sims' | 'android') => void;
  onResetDefaults: () => void;
  onBack: () => void;
}

const HiOsSwitch: React.FC<{
  checked: boolean;
  onChange: (next: boolean) => void;
  ariaLabel: string;
}> = ({ checked, onChange, ariaLabel }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={ariaLabel}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-[28px] w-[48px] shrink-0 items-center rounded-full transition-colors duration-200 cursor-pointer ${
      checked ? 'bg-[#2b7fff]' : 'bg-[#5a5a5f]'
    }`}
  >
    <span
      className={`inline-block h-[22px] w-[22px] rounded-full bg-white shadow transition-transform duration-200 hios-ease ${
        checked ? 'translate-x-[23px]' : 'translate-x-[3px]'
      }`}
    />
  </button>
);

const NavRow: React.FC<{
  title: string;
  subtitle?: string;
  onClick: () => void;
}> = ({ title, subtitle, onClick }) => (
  <RippleButton
    type="button"
    onClick={onClick}
    className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-white/[0.04] transition-colors cursor-pointer"
  >
    <div className="min-w-0">
      <p className="text-[15px] font-normal text-white leading-snug">{title}</p>
      {subtitle && (
        <p className="text-[11.5px] text-[#8e8e93] mt-0.5 leading-snug">{subtitle}</p>
      )}
    </div>
    <ChevronRight className="w-5 h-5 text-[#7c7c82] shrink-0" />
  </RippleButton>
);

const ToggleRow: React.FC<{
  title: string;
  subtitle?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}> = ({ title, subtitle, checked, onChange }) => (
  <div
    onClick={() => onChange(!checked)}
    className="w-full px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-white/[0.03] transition-colors cursor-pointer"
  >
    <div className="min-w-0 flex-1">
      <p className="text-[15px] font-normal text-white leading-snug">{title}</p>
      {subtitle && (
        <p className="text-[11.5px] text-[#8e8e93] mt-1 leading-[1.35]">{subtitle}</p>
      )}
    </div>
    <div onClick={(e) => e.stopPropagation()}>
      <HiOsSwitch checked={checked} onChange={onChange} ariaLabel={title} />
    </div>
  </div>
);

export const HiOsSettingsScreen: React.FC<HiOsSettingsScreenProps> = ({
  preferences,
  simProfiles,
  bankProfile,
  onUpdatePreferences,
  onUpdateSim,
  onUpdateBank,
  onOpenStudio,
  onResetDefaults,
  onBack,
}) => {
  const [page, setPage] = useState<SettingsPage>('root');
  const [blockDraft, setBlockDraft] = useState('');
  const [receiverDraft, setReceiverDraft] = useState(bankProfile.receiverName ?? '');
  const [receiverSaved, setReceiverSaved] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setReceiverDraft(bankProfile.receiverName ?? '');
  }, [bankProfile.receiverName]);

  const handleSaveReceiver = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = receiverDraft.trim();
    onUpdateBank({ ...bankProfile, receiverName: cleaned });
    setReceiverSaved(true);
    window.setTimeout(() => setReceiverSaved(false), 1800);
  };

  const patch = (partial: Partial<DialerPreferences>) => {
    onUpdatePreferences({ ...preferences, ...partial });
  };

  const titleByPage: Record<SettingsPage, string> = {
    root: 'Settings',
    blocked: 'Blocked',
    identify: 'Unknown Numbers Identification',
    sim: 'SIM & Network Settings',
    sounds: 'Sounds & Vibration',
    caller_id: 'Caller ID Display',
    video: 'My Video Show',
    advanced: 'Advanced Settings',
  };

  const handleAddBlocked = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = blockDraft.trim();
    if (!cleaned) return;
    if (preferences.blockedNumbers.includes(cleaned)) {
      setBlockDraft('');
      return;
    }
    patch({ blockedNumbers: [cleaned, ...preferences.blockedNumbers] });
    setBlockDraft('');
  };

  return (
    <div className="flex flex-col h-full bg-black text-white overflow-hidden animate-screen-enter">
      {/* Top Bar with adaptive status-bar / punch-hole clearance for all Android phones */}
      <header className="pb-2 px-3 pt-[max(env(safe-area-inset-top),1.25rem)] lg:pt-3 flex items-center gap-2 shrink-0 bg-black">
        <RippleButton
          type="button"
          onClick={() => (page === 'root' ? onBack() : setPage('root'))}
          className="w-10 h-10 rounded-full flex items-center justify-center text-white hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
          aria-label={page === 'root' ? 'Back to Recents' : 'Back to Settings'}
        >
          <ArrowLeft className="w-[22px] h-[22px] stroke-[2]" />
        </RippleButton>
        <h1 className="text-[18px] font-medium tracking-[-0.01em] text-white truncate">
          {titleByPage[page]}
        </h1>
      </header>

      <div key={page} className="flex-1 min-h-0 overflow-y-auto dialer-scroll px-4 pb-[max(env(safe-area-inset-bottom),2rem)] pt-2 space-y-4 animate-ussd-page">
        {page === 'root' && (
          <>
            {/* Manual Receiver Name Setter for *889# transfers */}
            <form
              onSubmit={handleSaveReceiver}
              className="rounded-[20px] bg-[#18181b] px-5 py-4 space-y-2.5"
            >
              <div>
                <p className="text-[14.5px] font-normal text-white leading-snug">
                  *889# Receiver Name
                </p>
                <p className="text-[11.5px] text-[#8e8e93] mt-0.5 leading-[1.35]">
                  Used as the recipient name inside *889# transfers (keeps sender name separate).
                </p>
              </div>
              <div className="flex items-center gap-2 pt-0.5">
                <input
                  type="text"
                  value={receiverDraft}
                  onChange={(e) => {
                    setReceiverDraft(e.target.value);
                    if (receiverSaved) setReceiverSaved(false);
                  }}
                  placeholder="Enter receiver full name"
                  aria-label="Receiver name for *889#"
                  className="flex-1 min-w-0 h-9 bg-black/50 border border-white/10 rounded-xl px-3 text-[13px] text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#2b7fff]"
                />
                <button
                  type="submit"
                  className={`h-9 px-3.5 rounded-xl text-[12.5px] font-medium text-white inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
                    receiverSaved
                      ? 'bg-[#20d15d]'
                      : 'bg-[#2b7fff] hover:bg-[#4da3ff]'
                  }`}
                >
                  {receiverSaved && <Check className="w-4 h-4" />}
                  {receiverSaved ? 'Saved' : 'Save'}
                </button>
              </div>
            </form>

            {/* Card 1: Toggle Group matching video 00:39 */}
            <div className="rounded-[20px] bg-[#18181b] overflow-hidden divide-y divide-white/[0.04]">
              <ToggleRow
                title="Flash for Calls"
                subtitle="Remind you through the light when the screen is off."
                checked={preferences.flashForCalls}
                onChange={(v) => patch({ flashForCalls: v })}
              />
              <ToggleRow
                title="Auto-record Calls"
                checked={preferences.autoRecordCalls}
                onChange={(v) => patch({ autoRecordCalls: v })}
              />
              <ToggleRow
                title="WhatsApp Enhancement"
                subtitle="When it is turned on, a WhatsApp icon will be shown on the dial pad."
                checked={preferences.whatsappEnhancement}
                onChange={(v) => patch({ whatsappEnhancement: v })}
              />
              <NavRow title="My Video Show" onClick={() => setPage('video')} />
            </div>

            {/* Card 2: Call Management Group */}
            <div className="rounded-[20px] bg-[#18181b] overflow-hidden divide-y divide-white/[0.04]">
              <NavRow
                title="Blocked"
                subtitle={
                  preferences.blockedNumbers.length > 0
                    ? `${preferences.blockedNumbers.length} blocked`
                    : undefined
                }
                onClick={() => setPage('blocked')}
              />
              <NavRow
                title="Unknown Numbers Identification"
                onClick={() => setPage('identify')}
              />
              <NavRow
                title="SIM & Network Settings"
                onClick={() => setPage('sim')}
              />
              <NavRow
                title="Sounds & Vibration"
                onClick={() => setPage('sounds')}
              />
              <NavRow
                title="Caller ID Display"
                onClick={() => setPage('caller_id')}
              />
            </div>

            {/* Card 3: Advanced Settings */}
            <div className="rounded-[20px] bg-[#18181b] overflow-hidden">
              <NavRow
                title="Advanced Settings"
                onClick={() => setPage('advanced')}
              />
            </div>
          </>
        )}

        {page === 'blocked' && (
          <div className="space-y-4">
            <form
              onSubmit={handleAddBlocked}
              className="rounded-[20px] bg-[#18181b] p-4 flex items-center gap-2"
            >
              <input
                type="text"
                value={blockDraft}
                onChange={(e) => setBlockDraft(e.target.value)}
                placeholder="Enter number to block"
                className="flex-1 min-w-0 h-10 bg-black/50 border border-white/10 rounded-xl px-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#2b7fff]"
              />
              <button
                type="submit"
                className="h-10 px-3.5 rounded-xl bg-[#2b7fff] text-white text-sm font-medium inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
                Block
              </button>
            </form>

            <div className="rounded-[20px] bg-[#18181b] overflow-hidden">
              {preferences.blockedNumbers.length === 0 ? (
                <p className="px-5 py-8 text-center text-sm text-[#8e8e93]">
                  No blocked numbers yet
                </p>
              ) : (
                <div className="divide-y divide-white/[0.04]">
                  {preferences.blockedNumbers.map((num) => (
                    <div
                      key={num}
                      className="px-5 py-3.5 flex items-center justify-between gap-3"
                    >
                      <span className="text-[15.5px] text-white tabular-nums truncate">
                        {num}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          patch({
                            blockedNumbers: preferences.blockedNumbers.filter(
                              (n) => n !== num
                            ),
                          })
                        }
                        className="w-9 h-9 rounded-full flex items-center justify-center text-zinc-400 hover:text-[#f05252] hover:bg-white/10 cursor-pointer"
                        aria-label={`Unblock ${num}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {page === 'identify' && (
          <div className="rounded-[20px] bg-[#18181b] overflow-hidden">
            <ToggleRow
              title="Identify unknown numbers"
              subtitle="Show offline carrier and region labels like Ethiopia or Unknown in Recents."
              checked={preferences.identifyUnknownNumbers}
              onChange={(v) => patch({ identifyUnknownNumbers: v })}
            />
          </div>
        )}

        {page === 'sim' && (
          <div className="space-y-4">
            {([1, 2] as SimSlot[]).map((slot) => {
              const sim = simProfiles[slot];
              return (
                <div
                  key={slot}
                  className="rounded-[20px] bg-[#18181b] p-4 space-y-3"
                >
                  <p className="text-sm font-semibold text-white">
                    SIM {slot} · {sim.shortName}
                  </p>
                  <label className="block space-y-1">
                    <span className="text-xs text-[#8e8e93]">Carrier name</span>
                    <input
                      type="text"
                      value={sim.carrier}
                      onChange={(e) =>
                        onUpdateSim(slot, { ...sim, carrier: e.target.value })
                      }
                      className="w-full h-10 bg-black/50 border border-white/10 rounded-xl px-3 text-sm text-white focus:outline-none focus:border-[#2b7fff]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs text-[#8e8e93]">Phone number</span>
                    <input
                      type="text"
                      value={sim.phoneNumber}
                      onChange={(e) =>
                        onUpdateSim(slot, { ...sim, phoneNumber: e.target.value })
                      }
                      className="w-full h-10 bg-black/50 border border-white/10 rounded-xl px-3 text-sm text-white tabular-nums focus:outline-none focus:border-[#2b7fff]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs text-[#8e8e93]">
                      Simulated balance ({sim.currency})
                    </span>
                    <input
                      type="number"
                      step="0.5"
                      value={sim.balance}
                      onChange={(e) =>
                        onUpdateSim(slot, {
                          ...sim,
                          balance: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="w-full h-10 bg-black/50 border border-white/10 rounded-xl px-3 text-sm text-white tabular-nums focus:outline-none focus:border-[#2b7fff]"
                    />
                  </label>
                </div>
              );
            })}
          </div>
        )}

        {page === 'sounds' && (
          <div className="rounded-[20px] bg-[#18181b] overflow-hidden divide-y divide-white/[0.04]">
            <ToggleRow
              title="Dial pad touch tones"
              subtitle="Play classic DTMF audio when pressing keypad digits."
              checked={preferences.dtmfSound}
              onChange={(v) => patch({ dtmfSound: v })}
            />
            <ToggleRow
              title="Touch vibration"
              subtitle="Light haptic feedback on keypad and call buttons."
              checked={preferences.vibrate}
              onChange={(v) => patch({ vibrate: v })}
            />
          </div>
        )}

        {page === 'caller_id' && (
          <div className="rounded-[20px] bg-[#18181b] overflow-hidden divide-y divide-white/[0.04]">
            {(
              [
                {
                  id: 'fullscreen',
                  title: 'Full screen',
                  subtitle: 'Display full incoming and outgoing call screens.',
                },
                {
                  id: 'banner',
                  title: 'Pop-up window',
                  subtitle: 'Compact dark banner style during simulated calls.',
                },
              ] as const
            ).map((opt) => (
              <RippleButton
                key={opt.id}
                type="button"
                onClick={() => patch({ callerIdDisplay: opt.id })}
                className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left cursor-pointer"
              >
                <div>
                  <p className="text-[16px] text-white">{opt.title}</p>
                  <p className="text-[12.5px] text-[#8e8e93] mt-0.5">
                    {opt.subtitle}
                  </p>
                </div>
                <span
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    preferences.callerIdDisplay === opt.id
                      ? 'border-[#2b7fff]'
                      : 'border-zinc-500'
                  }`}
                >
                  {preferences.callerIdDisplay === opt.id && (
                    <span className="w-2.5 h-2.5 rounded-full bg-[#2b7fff]" />
                  )}
                </span>
              </RippleButton>
            ))}
          </div>
        )}

        {page === 'video' && (
          <div className="rounded-[20px] bg-[#18181b] px-5 py-6 text-center space-y-2">
            <p className="text-[16px] font-medium text-white">Default dark theme</p>
            <p className="text-[13px] text-[#8e8e93] leading-relaxed">
              Video show clips are disabled in offline mode. Simulated calls use
              the pure black HiOS call screen.
            </p>
          </div>
        )}

        {page === 'advanced' && (
          <div className="space-y-4">
            <div className="rounded-[20px] bg-[#18181b] overflow-hidden divide-y divide-white/[0.04]">
              <NavRow
                title="Custom USSD Menus"
                subtitle="Edit *889#, *804#, or add your own offline menus"
                onClick={() => onOpenStudio('menus')}
              />
              <NavRow
                title="SIM & Bank Profile Studio"
                subtitle="Configure CBE account & simulated airtime"
                onClick={() => onOpenStudio('sims')}
              />
              <NavRow
                title="Android Kotlin Source"
                subtitle="Browse & download Jetpack Compose + Room project"
                onClick={() => onOpenStudio('android')}
              />
            </div>

            <div className="rounded-[20px] bg-[#18181b] overflow-hidden">
              {!confirmReset ? (
                <RippleButton
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="w-full px-5 py-4 flex items-center gap-3 text-left text-[#f05252] cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" />
                  <span className="text-[15.5px]">Reset call log & defaults</span>
                </RippleButton>
              ) : (
                <div className="px-5 py-4 flex items-center justify-between gap-3">
                  <span className="text-sm text-zinc-200">Restore default data?</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="h-8 px-3 rounded-lg bg-white/10 text-xs text-white cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onResetDefaults();
                        setConfirmReset(false);
                        setPage('root');
                      }}
                      className="h-8 px-3 rounded-lg bg-[#f05252] text-xs font-medium text-white cursor-pointer"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
