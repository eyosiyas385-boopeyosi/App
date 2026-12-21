import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Plus, Search, Video, X } from 'lucide-react';
import { KEYPAD_KEYS } from '../data/defaults';
import {
  Contact,
  DialerPreferences,
  SimProfile,
  SimSlot,
  UssdMenu,
} from '../types/dialer';
import { playDtmfTone, triggerHaptic } from '../utils/dtmf';
import { getAvatarColor, matchesT9 } from '../utils/storage';
import {
  FilledBackspaceIcon,
  FilledPersonIcon,
  SimCallHandset,
  VoicemailTapeIcon,
} from './HiOsIcons';
import { RippleButton } from './RippleButton';
import { SamsungOverflowMenu } from './SamsungOverflowMenu';

interface SamsungKeypadScreenProps {
  contacts: Contact[];
  ussdMenus: UssdMenu[];
  simProfiles: Record<SimSlot, SimProfile>;
  preferences: DialerPreferences;
  dialInput: string;
  onDialInputChange: (val: string) => void;
  onOpenSettings: () => void;
  onOpenStudio: () => void;
  onDial: (target: string, sim: SimSlot) => void;
  onWhatsApp: (target: string) => void;
  onSaveContact: (prefillPhone: string) => void;
}

/** Highlights matching characters in Samsung green (#2bc866) */
function renderGreenHighlight(text: string, query: string) {
  const q = query.trim();
  if (!q) return text;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <span className="text-[#2bc866]">{text.slice(idx, idx + q.length)}</span>
      {text.slice(idx + q.length)}
    </>
  );
}

export const SamsungKeypadScreen: React.FC<SamsungKeypadScreenProps> = ({
  contacts,
  ussdMenus,
  simProfiles,
  preferences,
  dialInput,
  onDialInputChange,
  onOpenSettings,
  onOpenStudio,
  onDial,
  onWhatsApp,
  onSaveContact,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const longPressZeroRef = useRef<number | null>(null);
  const longPressDelRef = useRef<number | null>(null);

  const activeQuery = searchOpen ? searchQuery.trim() : dialInput.trim();

  const matches = useMemo(() => {
    const q = activeQuery.toLowerCase();
    if (!q) return [];
    const normQ = q.replace(/\s+/g, '');
    const seen = new Set<string>();
    const list: Array<{
      id: string;
      title: string;
      subtitle: string;
      target: string;
      isSaved: boolean;
      sim: SimSlot;
    }> = [];

    for (const c of contacts) {
      const compact = c.phone.replace(/\s+/g, '');
      const hit =
        compact.toLowerCase().includes(normQ) ||
        c.name.toLowerCase().includes(q) ||
        matchesT9(c.name, q) ||
        (c.note ?? '').toLowerCase().includes(q);
      if (hit) {
        seen.add(compact);
        list.push({
          id: `c-${c.id}`,
          title: c.name,
          subtitle: c.phone.startsWith('*') ? c.note || 'Service code' : c.phone,
          target: c.phone,
          isSaved: true,
          sim: c.preferredSim ?? 1,
        });
      }
    }

    for (const m of ussdMenus) {
      const compact = m.code.replace(/\s+/g, '');
      if (seen.has(compact)) continue;
      if (
        compact.toLowerCase().includes(normQ) ||
        m.title.toLowerCase().includes(q)
      ) {
        list.push({
          id: `m-${m.id}`,
          title: m.title,
          subtitle: m.code,
          target: m.code,
          isSaved: false,
          sim: m.simScope === 2 ? 2 : 1,
        });
      }
    }

    return list.slice(0, 5);
  }, [activeQuery, contacts, ussdMenus]);

  const handleDigit = (digit: string) => {
    if (preferences.dtmfSound) playDtmfTone(digit);
    if (preferences.vibrate) triggerHaptic(10);
    onDialInputChange(dialInput + digit);
  };

  const handleZeroDown = () => {
    if (longPressZeroRef.current) window.clearTimeout(longPressZeroRef.current);
    longPressZeroRef.current = window.setTimeout(() => {
      if (preferences.dtmfSound) playDtmfTone('+');
      if (preferences.vibrate) triggerHaptic(20);
      onDialInputChange(dialInput + '+');
      longPressZeroRef.current = null;
    }, 450);
  };

  const handleZeroUp = () => {
    if (longPressZeroRef.current !== null) {
      window.clearTimeout(longPressZeroRef.current);
      longPressZeroRef.current = null;
      handleDigit('0');
    }
  };

  const handleBackspaceDown = () => {
    if (longPressDelRef.current) window.clearTimeout(longPressDelRef.current);
    longPressDelRef.current = window.setTimeout(() => {
      if (preferences.vibrate) triggerHaptic(22);
      onDialInputChange('');
      longPressDelRef.current = null;
    }, 500);
  };

  const handleBackspaceUp = () => {
    if (longPressDelRef.current !== null) {
      window.clearTimeout(longPressDelRef.current);
      longPressDelRef.current = null;
      if (dialInput.length > 0) {
        if (preferences.vibrate) triggerHaptic(8);
        onDialInputChange(dialInput.slice(0, -1));
      }
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inOtherInput =
        target &&
        target !== inputRef.current &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT');
      if (inOtherInput) return;
      if (/^[0-9*#+]$/.test(e.key)) {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === 'Backspace' && dialInput.length > 0) {
        e.preventDefault();
        onDialInputChange(dialInput.slice(0, -1));
      } else if (e.key === 'Enter' && dialInput.trim()) {
        e.preventDefault();
        onDial(dialInput.trim(), 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const hasInput = dialInput.trim().length > 0;
  const displaySize =
    dialInput.length > 15
      ? 'text-[22px]'
      : dialInput.length > 11
      ? 'text-[27px]'
      : 'text-[34px]';

  return (
    <div className="flex-1 flex flex-col h-full min-h-0 bg-black text-white select-none overflow-hidden">
      {/* Top Area: Either "Phone" header OR live Samsung contact match card(s) */}
      {hasInput && !searchOpen ? (
        <div className="px-3 pt-[max(env(safe-area-inset-top),0.75rem)] lg:pt-4 pb-1 shrink-0 min-h-[76px] max-h-[124px] overflow-hidden flex flex-col justify-start gap-1.5">
          {matches.slice(0, 1).map((row) => (
            <RippleButton
              key={row.id}
              type="button"
              onClick={() => {
                onDialInputChange(row.target);
                onDial(row.target, row.sim);
              }}
              className="w-full px-3.5 py-2 rounded-[22px] bg-[#17171a] flex items-center gap-3 text-left hover:bg-[#1f1f24] transition-colors cursor-pointer"
            >
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-medium shrink-0"
                style={{
                  backgroundColor: row.isSaved ? getAvatarColor(row.title) : '#d97c8c',
                }}
              >
                {row.isSaved ? (
                  row.title.charAt(0).toUpperCase()
                ) : (
                  <FilledPersonIcon className="w-[18px] h-[18px]" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] text-white truncate leading-tight">
                  {renderGreenHighlight(row.title, dialInput)}
                </p>
                <p className="text-[12px] text-[#9c9ca4] truncate tabular-nums">
                  {renderGreenHighlight(row.subtitle, dialInput)}
                </p>
              </div>
            </RippleButton>
          ))}
        </div>
      ) : (
        <header className="px-5 pt-[max(env(safe-area-inset-top),0.75rem)] lg:pt-4 pb-2 flex items-center justify-between gap-2 shrink-0 min-h-[56px]">
          {searchOpen ? (
            <div className="flex-1 flex items-center gap-2 bg-[#1c1c20] rounded-full px-3.5 h-10 animate-screen-enter">
              <Search className="w-4 h-4 text-[#9e9ea6] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search contacts or USSD"
                autoFocus
                className="flex-1 bg-transparent text-[14.5px] text-white placeholder:text-zinc-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSearchOpen(false);
                }}
                className="w-7 h-7 rounded-full flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <h1 className="text-[21px] font-semibold tracking-[-0.015em] text-white">
              Phone
            </h1>
          )}

          <div className="flex items-center gap-1 shrink-0">
            {!searchOpen && (
              <RippleButton
                type="button"
                onClick={() => setSearchOpen(true)}
                className="w-9 h-9 rounded-full flex items-center justify-center text-white hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
                aria-label="Search"
              >
                <Search className="w-[21px] h-[21px] stroke-[2]" />
              </RippleButton>
            )}
            <SamsungOverflowMenu
              open={menuOpen}
              onToggle={() => setMenuOpen((o) => !o)}
              onClose={() => setMenuOpen(false)}
              onOpenSettings={onOpenSettings}
              onOpenStudio={onOpenStudio}
              onAddContact={() => onSaveContact(dialInput.trim())}
            />
          </div>
        </header>
      )}

      {/* Search overlay matches when user tapped magnifying glass */}
      {searchOpen && (
        <div className="px-3 pb-2 space-y-1.5 shrink-0 max-h-[210px] overflow-y-auto no-scrollbar">
          {matches.map((row) => (
            <RippleButton
              key={row.id}
              type="button"
              onClick={() => {
                setSearchOpen(false);
                setSearchQuery('');
                onDialInputChange(row.target);
                onDial(row.target, row.sim);
              }}
              className="w-full px-3.5 py-2.5 rounded-[20px] bg-[#17171a] flex items-center gap-3 text-left cursor-pointer"
            >
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-medium shrink-0"
                style={{
                  backgroundColor: row.isSaved ? getAvatarColor(row.title) : '#d97c8c',
                }}
              >
                {row.isSaved ? row.title.charAt(0).toUpperCase() : '#'}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] text-white truncate">{row.title}</p>
                <p className="text-[12px] text-[#9c9ca4] truncate tabular-nums">{row.subtitle}</p>
              </div>
            </RippleButton>
          ))}
        </div>
      )}

      {/* Upper Spacer + "+ Add to Contacts" + Huge Number Display with Samsung Green Caret */}
      <div className="flex-1 min-h-0 flex flex-col items-center justify-end px-5 pb-[clamp(0.75rem,2.2svh,1.75rem)]">
        {hasInput && (
          <button
            type="button"
            onClick={() => onSaveContact(dialInput.trim())}
            className="mb-3 inline-flex items-center gap-1 text-[14px] font-medium text-[#24c864] hover:text-[#44dc7d] active:opacity-80 cursor-pointer transition-opacity"
          >
            <Plus className="w-4 h-4 stroke-[2.2]" />
            <span>Add to Contacts</span>
          </button>
        )}

        <div className="w-full min-h-[48px] flex items-center justify-center">
          <input
            ref={inputRef}
            type="text"
            inputMode="none"
            value={dialInput}
            onChange={(e) => onDialInputChange(e.target.value)}
            aria-label="Phone number or USSD code"
            className={`w-full bg-transparent text-center text-white font-normal tracking-tight tabular-nums caret-[#24c864] focus:outline-none ${displaySize}`}
          />
        </div>
      </div>

      {/* Samsung One UI 3x4 Borderless Keypad */}
      <div className="px-4 min-[380px]:px-6 pb-[clamp(0.5rem,1.4svh,1.1rem)] shrink-0">
        <div className="grid grid-cols-3 gap-x-2">
          {KEYPAD_KEYS.map((key) => {
            const isZero = key.digit === '0';
            const isOne = key.digit === '1';
            const isStar = key.digit === '*';
            const isHash = key.digit === '#';
            return (
              <RippleButton
                key={key.digit}
                type="button"
                rippleColor="rgba(255, 255, 255, 0.2)"
                onClick={isZero ? undefined : () => handleDigit(key.digit)}
                onPointerDown={isZero ? handleZeroDown : undefined}
                onPointerUp={isZero ? handleZeroUp : undefined}
                onPointerLeave={
                  isZero
                    ? () => {
                        if (longPressZeroRef.current !== null) {
                          window.clearTimeout(longPressZeroRef.current);
                          longPressZeroRef.current = null;
                        }
                      }
                    : undefined
                }
                onContextMenu={(e) => e.preventDefault()}
                className="h-[clamp(56px,8.5svh,72px)] rounded-full flex flex-col items-center justify-center active:bg-white/[0.12] transition-colors cursor-pointer"
                aria-label={isZero ? '0, hold for plus' : key.digit}
              >
                <span
                  className={`font-normal text-white leading-none tabular-nums ${
                    isStar
                      ? 'text-[34px] translate-y-[4px]'
                      : isHash
                      ? 'text-[26px]'
                      : 'text-[30px]'
                  }`}
                >
                  {key.digit}
                </span>
                <span className="h-[13px] mt-1 flex items-center justify-center text-[10px] font-medium tracking-[0.06em] text-[#9a9aa2]">
                  {isOne ? (
                    <VoicemailTapeIcon className="w-[17px] h-[9px] text-[#9a9aa2]" />
                  ) : isZero ? (
                    <span className="text-[14px] leading-none font-normal text-[#c7c7cc] -mt-0.5">
                      +
                    </span>
                  ) : (
                    key.letters
                  )}
                </span>
              </RippleButton>
            );
          })}
        </div>

        {/* Bottom Call Row matching video 00:06-00:07 */}
        <div className="mt-[clamp(0.85rem,2.2svh,1.5rem)] pb-[clamp(0.35rem,1.2svh,0.85rem)] grid grid-cols-[1fr_auto_1fr] items-center">
          {/* Left Video Call icon (appears when typing, just like Samsung One UI video 00:19) */}
          <div className="flex justify-center">
            {hasInput && (
              <RippleButton
                type="button"
                rippleColor="rgba(43, 200, 102, 0.25)"
                onClick={() => onWhatsApp(dialInput.trim())}
                className="w-12 h-12 rounded-full flex items-center justify-center text-[#1ec95b] hover:bg-white/[0.06] active:scale-90 transition-all cursor-pointer animate-screen-enter"
                aria-label="Video call shortcut"
                title="Video call (offline simulation)"
              >
                <Video className="w-[24px] h-[24px] fill-[#1ec95b] stroke-[#1ec95b]" />
              </RippleButton>
            )}
          </div>

          {/* Center Dual-SIM Emerald-Green Split Call Pill */}
          <div className="flex h-[52px] min-[380px]:h-[56px] rounded-full overflow-hidden bg-[#1ec95b]">
            <RippleButton
              type="button"
              rippleColor="rgba(255, 255, 255, 0.34)"
              onClick={() => {
                const target = dialInput.trim() || '*804#';
                if (!dialInput.trim()) onDialInputChange(target);
                if (preferences.vibrate) triggerHaptic(16);
                onDial(target, 1);
              }}
              className="w-[68px] min-[380px]:w-[74px] h-full flex items-center justify-center text-white active:scale-[0.94] transition-transform cursor-pointer"
              aria-label={`Call with SIM 1 (${simProfiles[1].shortName})`}
              title={`SIM 1 · ${simProfiles[1].shortName}`}
            >
              <SimCallHandset slot={1} className="w-[26px] h-[24px]" />
            </RippleButton>

            <div className="w-[1.5px] h-full bg-black/25" aria-hidden="true" />

            <RippleButton
              type="button"
              rippleColor="rgba(255, 255, 255, 0.34)"
              onClick={() => {
                const target = dialInput.trim() || '*804#';
                if (!dialInput.trim()) onDialInputChange(target);
                if (preferences.vibrate) triggerHaptic(16);
                onDial(target, 2);
              }}
              className="w-[68px] min-[380px]:w-[74px] h-full flex items-center justify-center text-white active:scale-[0.94] transition-transform cursor-pointer"
              aria-label={`Call with SIM 2 (${simProfiles[2].shortName})`}
              title={`SIM 2 · ${simProfiles[2].shortName}`}
            >
              <SimCallHandset slot={2} className="w-[26px] h-[24px]" />
            </RippleButton>
          </div>

          {/* Right Filled White Backspace (appears when typing, just like Samsung One UI video 00:19) */}
          <div className="flex justify-center">
            {hasInput && (
              <RippleButton
                type="button"
                onPointerDown={handleBackspaceDown}
                onPointerUp={handleBackspaceUp}
                onPointerLeave={() => {
                  if (longPressDelRef.current !== null) {
                    window.clearTimeout(longPressDelRef.current);
                    longPressDelRef.current = null;
                  }
                }}
                onContextMenu={(e) => e.preventDefault()}
                className="w-12 h-12 rounded-full flex items-center justify-center text-white hover:bg-white/[0.06] active:scale-90 transition-all cursor-pointer animate-screen-enter"
                aria-label="Delete digit (hold to clear)"
                title="Tap to delete, hold to clear"
              >
                <FilledBackspaceIcon className="w-[24px] h-[18px]" />
              </RippleButton>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
