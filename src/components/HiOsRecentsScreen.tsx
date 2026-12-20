import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Info, MessageSquare, Plus, Search, UserPlus, Video, X } from 'lucide-react';
import { KEYPAD_KEYS } from '../data/defaults';
import {
  Contact,
  DialerPreferences,
  RecentRecord,
  RecentsFilter,
  SimProfile,
  SimSlot,
  UssdMenu,
} from '../types/dialer';
import { playDtmfTone, triggerHaptic } from '../utils/dtmf';
import { formatRecentTimestamp, matchesT9 } from '../utils/storage';
import {
  BalanceWaveIcon,
  CallDirectionIcon,
  FilledBackspaceIcon,
  FilledPersonIcon,
  HdBadgeIcon,
  HiOsSettingsIcon,
  KeypadDotsIcon,
  SimBadgeIcon,
  SimCallHandset,
  VoicemailTapeIcon,
  WhatsAppIcon,
} from './HiOsIcons';
import { RippleButton } from './RippleButton';

interface HiOsRecentsScreenProps {
  recents: RecentRecord[];
  contacts: Contact[];
  ussdMenus: UssdMenu[];
  simProfiles: Record<SimSlot, SimProfile>;
  preferences: DialerPreferences;
  dialInput: string;
  onDialInputChange: (val: string) => void;
  keypadOpen: boolean;
  onToggleKeypad: () => void;
  onSetKeypadOpen: (open: boolean) => void;
  onOpenSettings: () => void;
  onDial: (target: string, sim: SimSlot) => void;
  onWhatsApp: (target: string) => void;
  onOpenInfo: (record: RecentRecord) => void;
  onSaveContact: (prefillPhone: string) => void;
}

/** Highlights matching substring in TECNO HiOS blue (#2b7fff) */
function renderHighlighted(text: string, query: string) {
  const q = query.trim();
  if (!q) return text;
  const normText = text.toLowerCase();
  const normQ = q.toLowerCase();
  const idx = normText.indexOf(normQ);
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <span className="text-[#2b7fff]">{text.slice(idx, idx + q.length)}</span>
      {text.slice(idx + q.length)}
    </>
  );
}

export const HiOsRecentsScreen: React.FC<HiOsRecentsScreenProps> = ({
  recents,
  contacts,
  ussdMenus,
  simProfiles,
  preferences,
  dialInput,
  onDialInputChange,
  keypadOpen,
  onToggleKeypad,
  onSetKeypadOpen,
  onOpenSettings,
  onDial,
  onWhatsApp,
  onOpenInfo,
  onSaveContact,
}) => {
  const [filter, setFilter] = useState<RecentsFilter>('all');
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [scrollTop, setScrollTop] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastScrollTopRef = useRef(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const longPressZeroRef = useRef<number | null>(null);
  const longPressDelRef = useRef<number | null>(null);

  const contactByPhone = useMemo(() => {
    const map = new Map<string, Contact>();
    for (const c of contacts) {
      map.set(c.phone.replace(/\s+/g, ''), c);
    }
    return map;
  }, [contacts]);

  // Exact video behavior (00:26 - 00:28): typing on keypad replaces Recents header with "All Contacts"
  const isDialpadSearching = keypadOpen && !searchOpen && dialInput.trim().length > 0;

  // Continuous scroll-linked header collapse progress (0 = expanded, 1 = docked inline)
  const collapseProgress =
    isDialpadSearching || searchOpen ? 1 : Math.min(1, Math.max(0, scrollTop / 56));

  const filteredRecents = useMemo(() => {
    const q = searchOpen ? query.trim().toLowerCase() : '';
    return recents.filter((item) => {
      if (filter === 'missed' && item.direction !== 'missed') return false;
      if (!q) return true;
      const saved = contactByPhone.get(item.target.replace(/\s+/g, ''));
      const displayName = saved?.name ?? item.label ?? '';
      return (
        item.target.replace(/\s+/g, '').toLowerCase().includes(q.replace(/\s+/g, '')) ||
        displayName.toLowerCase().includes(q) ||
        matchesT9(displayName, q) ||
        (item.location ?? '').toLowerCase().includes(q)
      );
    });
  }, [recents, filter, searchOpen, query, contactByPhone]);

  // Combined "All Contacts" + USSD shortcut matches for dialpad live search
  const dialpadMatches = useMemo(() => {
    const q = dialInput.trim().toLowerCase();
    if (!q || !isDialpadSearching) return [];
    const normQ = q.replace(/\s+/g, '');

    type MatchRow = {
      id: string;
      title: string;
      subtitle: string;
      target: string;
      isBalance: boolean;
      showSim?: boolean;
      sim: SimSlot;
    };

    const seenTargets = new Set<string>();
    const results: MatchRow[] = [];

    for (const c of contacts) {
      const compactPhone = c.phone.replace(/\s+/g, '');
      const matches =
        compactPhone.toLowerCase().includes(normQ) ||
        c.name.toLowerCase().includes(q) ||
        matchesT9(c.name, q) ||
        (c.note ?? '').toLowerCase().includes(q);
      if (matches) {
        seenTargets.add(compactPhone);
        const isBalance =
          c.phone === '*704#' ||
          c.phone === '*804#' ||
          c.name.toLowerCase().includes('balance');
        const isStarCode = c.phone.startsWith('*');
        results.push({
          id: `c-${c.id}`,
          title: c.name,
          subtitle: isStarCode && c.name === '*889' ? c.note || 'Ethio telecom' : c.phone,
          target: c.phone,
          isBalance,
          showSim: c.name === '*889',
          sim: c.preferredSim ?? 1,
        });
      }
    }

    for (const m of ussdMenus) {
      const compactCode = m.code.replace(/\s+/g, '');
      if (seenTargets.has(compactCode)) continue;
      if (
        compactCode.toLowerCase().includes(normQ) ||
        m.title.toLowerCase().includes(q)
      ) {
        results.push({
          id: `m-${m.id}`,
          title: m.title,
          subtitle: m.code,
          target: m.code,
          isBalance: m.category === 'Balance',
          sim: m.simScope === 2 ? 2 : 1,
        });
      }
    }

    return results.slice(0, 8);
  }, [contacts, ussdMenus, dialInput, isDialpadSearching]);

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
    }, 520);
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

      if (target === inputRef.current) {
        if (e.key === 'Enter' && dialInput.trim()) {
          e.preventDefault();
          onDial(dialInput.trim(), 1);
        }
        return;
      }

      if (/^[0-9*#+]$/.test(e.key)) {
        e.preventDefault();
        if (!keypadOpen) onSetKeypadOpen(true);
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

  // Smooth touch swipe between All / Missed Calls
  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || isDialpadSearching) return;
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0 && filter === 'all') setFilter('missed');
      else if (dx > 0 && filter === 'missed') setFilter('all');
    }
  };

  const displayFontSize =
    dialInput.length > 15
      ? 'text-[19px]'
      : dialInput.length > 11
      ? 'text-[23px]'
      : 'text-[27px]';

  // Dynamic bottom padding so the last call row can always scroll cleanly above the keypad or FAB
  const listBottomPad = keypadOpen
    ? dialInput.length > 0
      ? 'pb-[min(410px,58dvh)]'
      : 'pb-[min(365px,53dvh)]'
    : 'pb-24';

  return (
    <div className="flex-1 flex flex-col h-full min-h-0 bg-black text-white relative overflow-hidden">
      {/* Live Dialpad Search Header ("All Contacts") — exact match to video 00:26 - 00:28 */}
      {isDialpadSearching ? (
        <div className="flex-1 min-h-0 flex flex-col bg-black animate-screen-enter">
          <div className="px-5 pb-2 pt-[max(env(safe-area-inset-top),1.25rem)] lg:pt-4 shrink-0 bg-black">
            <h2 className="text-[14.5px] font-medium text-[#d4d4d8]">
              All Contacts
            </h2>
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar pb-[min(410px,58dvh)]">
            {dialpadMatches.length === 0 ? (
              <div className="pt-1">
                <RippleButton
                  type="button"
                  onClick={() => onSaveContact(dialInput.trim())}
                  className="w-full px-5 py-3.5 flex items-center gap-4 text-left hover:bg-white/[0.04] cursor-pointer"
                >
                  <Plus className="w-[22px] h-[22px] text-zinc-200 shrink-0" />
                  <span className="text-[15px] text-white">Create New Contact</span>
                </RippleButton>
                <RippleButton
                  type="button"
                  onClick={() => onSaveContact(dialInput.trim())}
                  className="w-full px-5 py-3.5 flex items-center gap-4 text-left hover:bg-white/[0.04] cursor-pointer"
                >
                  <UserPlus className="w-[20px] h-[20px] text-zinc-200 shrink-0" />
                  <span className="text-[15px] text-white">Add to Existing Contact</span>
                </RippleButton>
                <RippleButton
                  type="button"
                  onClick={() => onWhatsApp(dialInput.trim())}
                  className="w-full px-5 py-3.5 flex items-center gap-4 text-left hover:bg-white/[0.04] cursor-pointer"
                >
                  <MessageSquare className="w-[20px] h-[20px] text-zinc-200 shrink-0" />
                  <span className="text-[15px] text-white">Send SMS</span>
                </RippleButton>
                <RippleButton
                  type="button"
                  onClick={() => onWhatsApp(dialInput.trim())}
                  className="w-full px-5 py-3.5 flex items-center gap-4 text-left hover:bg-white/[0.04] cursor-pointer"
                >
                  <Video className="w-[21px] h-[21px] text-zinc-200 shrink-0" />
                  <span className="text-[15px] text-white">Meet Video Call</span>
                </RippleButton>
              </div>
            ) : (
              <div>
                {dialpadMatches.map((row) => (
                  <div
                    key={row.id}
                    className="flex items-center hover:bg-white/[0.04] transition-colors"
                  >
                    <RippleButton
                      type="button"
                      rippleColor="rgba(255,255,255,0.12)"
                      onClick={() => {
                        if (preferences.vibrate) triggerHaptic(10);
                        onDialInputChange(row.target);
                        onDial(row.target, row.sim);
                      }}
                      className="flex-1 min-w-0 px-5 py-3 flex items-center gap-3.5 text-left cursor-pointer"
                    >
                      {row.isBalance ? (
                        <BalanceWaveIcon className="w-10 h-10 shrink-0" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-[#b9a9f5] text-white flex items-center justify-center shrink-0">
                          <FilledPersonIcon className="w-[22px] h-[22px]" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-[15.5px] leading-snug text-white truncate">
                          {renderHighlighted(row.title, dialInput)}
                        </p>
                        <div className="flex items-center gap-1.5 mt-0.5 text-[12px] text-[#8e8e93] truncate">
                          {row.showSim && (
                            <SimBadgeIcon
                              slot={row.sim}
                              className="w-[12px] h-[14px] text-[#8e8e93] shrink-0"
                            />
                          )}
                          <span className="truncate tabular-nums">
                            {row.showSim ? row.subtitle : renderHighlighted(row.subtitle, dialInput)}
                          </span>
                        </div>
                      </div>
                    </RippleButton>
                    {row.showSim && (
                      <RippleButton
                        type="button"
                        onClick={() => onDialInputChange(row.target)}
                        className="w-10 h-10 mr-3 rounded-full flex items-center justify-center text-zinc-200 hover:bg-white/10 active:scale-90 transition-all cursor-pointer shrink-0"
                        aria-label={`Fill ${row.target}`}
                      >
                        <Info className="w-[21px] h-[21px] stroke-[1.6]" />
                      </RippleButton>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Top Action Bar with adaptive status-bar / punch-hole clearance for all Android phones */}
          <div className="px-5 pb-1 pt-[max(env(safe-area-inset-top),1.25rem)] lg:pt-4 flex items-center justify-between gap-2 shrink-0 min-h-[50px] z-20 bg-black">
            {!searchOpen && (
              <h1
                className="text-[19px] font-medium tracking-[-0.015em] text-white whitespace-nowrap will-change-transform"
                style={{
                  opacity: collapseProgress,
                  transform: `translateY(${(1 - collapseProgress) * 10}px)`,
                }}
              >
                Recents
              </h1>
            )}

            <div className="flex items-center gap-3 flex-1 justify-end">
              {searchOpen ? (
                <div className="flex-1 flex items-center gap-2 bg-[#161619] rounded-full px-3 h-9 animate-screen-enter">
                  <Search className="w-4 h-4 text-zinc-400 shrink-0" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search number or name"
                    autoFocus
                    className="flex-1 bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setSearchOpen(false);
                    }}
                    className="w-6 h-6 rounded-full flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
                    aria-label="Close search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <RippleButton
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-zinc-200 hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
                  aria-label="Search recents"
                >
                  <Search className="w-[22px] h-[22px] stroke-[2]" />
                </RippleButton>
              )}

              <RippleButton
                type="button"
                onClick={onOpenSettings}
                className="w-10 h-10 rounded-full flex items-center justify-center text-zinc-200 hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
                aria-label="Open Settings"
                title="Settings"
              >
                <HiOsSettingsIcon className="w-[23px] h-[23px]" />
              </RippleButton>
            </div>
          </div>

          {/* Smooth Collapsing Large Title — locked 1:1 to scroll finger movement like Android CollapsingToolbarLayout */}
          <div
            className="overflow-hidden shrink-0 bg-black z-10 will-change-[height,opacity]"
            style={{
              height: searchOpen ? 0 : Math.max(0, 50 * (1 - collapseProgress)),
              opacity: searchOpen ? 0 : Math.max(0, 1 - collapseProgress * 1.35),
            }}
            aria-hidden="true"
          >
            <div
              className="px-6 pt-1 pb-2 will-change-transform"
              style={{
                transform: `translateY(${-collapseProgress * 12}px) scale(${1 - collapseProgress * 0.14})`,
                transformOrigin: 'left center',
              }}
            >
              <p className="text-[28px] font-medium tracking-[-0.02em] leading-none text-white">
                Recents
              </p>
            </div>
          </div>

          {/* All / Missed Calls Tabs with single persistent sliding blue underline */}
          <div className="relative grid grid-cols-2 shrink-0 bg-black z-10 pb-1.5">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="flex flex-col items-center pt-2.5 pb-2 cursor-pointer active:opacity-75 transition-opacity"
            >
              <span
                className={`text-[14.5px] font-medium transition-colors duration-200 ${
                  filter === 'all' ? 'text-white' : 'text-[#8e8e93]'
                }`}
              >
                All
              </span>
            </button>

            <button
              type="button"
              onClick={() => setFilter('missed')}
              className="flex flex-col items-center pt-2.5 pb-2 cursor-pointer active:opacity-75 transition-opacity"
            >
              <span
                className={`text-[14.5px] font-medium transition-colors duration-200 ${
                  filter === 'missed' ? 'text-white' : 'text-[#8e8e93]'
                }`}
              >
                Missed Calls
              </span>
            </button>

            {/* Single gliding HiOS blue bar */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-0 w-1/2 flex justify-center hios-tab-indicator"
              style={{
                transform: `translateX(${filter === 'all' ? '0%' : '100%'})`,
              }}
            >
              <span
                className={`h-[3px] rounded-full bg-[#2b7fff] transition-all duration-200 ${
                  filter === 'all' ? 'w-8' : 'w-11'
                }`}
              />
            </div>
          </div>

          {/* Scrollable Recents List — hidden scrollbar like native TECNO HiOS */}
          <div
            ref={scrollRef}
            className={`flex-1 min-h-0 overflow-y-auto no-scrollbar transition-[padding] duration-200 ${listBottomPad}`}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onScroll={(e) => {
              const top = e.currentTarget.scrollTop;
              const delta = top - lastScrollTopRef.current;
              if (keypadOpen && delta > 14 && top > 20) {
                onSetKeypadOpen(false);
              }
              lastScrollTopRef.current = top;
              setScrollTop(top);
            }}
          >
            {filteredRecents.length === 0 ? (
              <div className="h-[220px] flex flex-col items-center justify-center px-6 text-center animate-screen-enter">
                <p className="text-sm text-zinc-400">
                  {filter === 'missed' ? 'No missed calls' : 'No matching calls'}
                </p>
              </div>
            ) : (
              <div
                key={filter}
                className={`pt-1.5 ${
                  filter === 'missed' ? 'animate-tab-from-right' : 'animate-tab-from-left'
                }`}
              >
                {filteredRecents.map((item) => {
                  const saved = contactByPhone.get(item.target.replace(/\s+/g, ''));
                  const title = item.label ?? saved?.name ?? item.target;
                  const isMissed = item.direction === 'missed';
                  const timeObj = formatRecentTimestamp(item.timestamp);
                  const subLabel = preferences.identifyUnknownNumbers
                    ? item.location ?? (saved ? 'Mobile' : 'Unknown')
                    : saved
                    ? 'Mobile'
                    : item.target;

                  return (
                    <div
                      key={item.id}
                      className="flex items-center hover:bg-white/[0.03] transition-colors"
                    >
                      <RippleButton
                        type="button"
                        rippleColor="rgba(255,255,255,0.12)"
                        onClick={() => onDial(item.target, item.sim)}
                        className="flex-1 min-w-0 flex items-center gap-3.5 text-left pl-5 pr-2 py-4 cursor-pointer"
                      >
                        <div className="w-5 flex items-center justify-center shrink-0 self-start mt-1.5">
                          <CallDirectionIcon direction={item.direction} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-[16px] leading-[1.2] tracking-[-0.01em] truncate tabular-nums ${
                              isMissed ? 'text-[#f05252]' : 'text-white'
                            }`}
                          >
                            {title}
                          </p>
                          {/* Exact video detail: grouped missed count "(4)" on second line in red */}
                          {isMissed && item.missedCount && item.missedCount > 1 && (
                            <p className="text-[14px] leading-[1.15] text-[#f05252] tabular-nums mt-0.5">
                              ({item.missedCount})
                            </p>
                          )}
                          <div className="flex items-center gap-1.5 mt-1 text-[12px] text-[#8e8e93]">
                            {!item.hideSimBadge && (
                              <SimBadgeIcon
                                slot={item.sim}
                                className="w-[12px] h-[14px] text-[#8e8e93] shrink-0"
                              />
                            )}
                            {item.hd && (
                              <HdBadgeIcon className="w-[19px] h-[13px] text-[#8e8e93] shrink-0" />
                            )}
                            <span className="truncate">{subLabel}</span>
                          </div>
                        </div>
                      </RippleButton>

                      <div className="flex items-center gap-3 shrink-0 pr-5 pl-1">
                        {timeObj.secondary ? (
                          <div className="text-right text-[11.5px] leading-[1.2] text-[#8e8e93] tabular-nums whitespace-nowrap">
                            <div>{timeObj.primary}</div>
                            <div>{timeObj.secondary}</div>
                          </div>
                        ) : (
                          <span className="text-[12px] text-[#8e8e93] tabular-nums whitespace-nowrap">
                            {timeObj.primary}
                          </span>
                        )}
                        <RippleButton
                          type="button"
                          onClick={() => onOpenInfo(item)}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-200 hover:bg-white/10 active:scale-90 transition-all cursor-pointer"
                          aria-label={`Details for ${title}`}
                        >
                          <Info className="w-[21px] h-[21px] stroke-[1.6]" />
                        </RippleButton>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}

      {/* Sliding Bottom TECNO HiOS Keypad Sheet — fluid heights for all Android aspect ratios */}
      <div
        className={`hios-keypad-sheet absolute inset-x-0 bottom-0 z-20 bg-black border-t border-white/[0.1] pt-1.5 pb-[clamp(0.75rem,1.8dvh,1.25rem)] px-3 min-[380px]:px-4 select-none ${
          keypadOpen
            ? 'translate-y-0 opacity-100 pointer-events-auto'
            : 'translate-y-full opacity-0 pointer-events-none'
        }`}
        aria-hidden={!keypadOpen}
      >
        {/* Smoothly expanding Number / USSD Entry Bar with filled white backspace key */}
        <div className="hios-expand-row" data-open={dialInput.length > 0 ? 'true' : 'false'}>
          <div className="hios-expand-inner">
            <div className="flex items-center gap-2 py-1.5 border-b border-white/[0.08] mb-1">
              <div className="w-10 shrink-0" aria-hidden="true" />

              <input
                ref={inputRef}
                type="text"
                inputMode="none"
                value={dialInput}
                onChange={(e) => onDialInputChange(e.target.value)}
                aria-label="USSD code or phone number"
                className={`flex-1 min-w-0 bg-transparent text-center text-white font-normal tracking-tight tabular-nums focus:outline-none ${displayFontSize}`}
              />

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
                className="w-11 h-9 rounded-full flex items-center justify-center text-white active:scale-90 transition-transform cursor-pointer shrink-0"
                aria-label="Delete digit (hold to clear)"
                title="Tap to delete, hold to clear"
              >
                <FilledBackspaceIcon className="w-[24px] h-[18px]" />
              </RippleButton>
            </div>
          </div>
        </div>

        {/* Classic 3-Column Borderless HiOS Telephone Keypad — taller rhythm matching real TECNO screenshot */}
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
                rippleColor="rgba(255, 255, 255, 0.16)"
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
                className="h-[clamp(48px,7.5dvh,62px)] rounded-full flex flex-col items-center justify-center active:scale-[0.93] transition-transform duration-100 cursor-pointer"
                aria-label={isZero ? '0, hold for plus' : key.digit}
              >
                <span
                  className={`font-normal text-white leading-none tabular-nums ${
                    isStar
                      ? 'text-[31px] translate-y-[3px]'
                      : isHash
                      ? 'text-[24px]'
                      : 'text-[27px]'
                  }`}
                >
                  {key.digit}
                </span>
                <span className="h-[13px] mt-1 flex items-center justify-center text-[9.5px] font-medium tracking-[0.06em] text-[#9e9ea4]">
                  {isOne ? (
                    <VoicemailTapeIcon className="w-[17px] h-[9px] text-[#9e9ea4]" />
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

        {/* Action Row: Flat HiOS green split SIM 1 | SIM 2 pill + flat WhatsApp circle (responsive for 320px+ Android widths) */}
        <div
          className={`mt-[clamp(0.5rem,1.5dvh,1rem)] grid grid-cols-[1fr_auto_1fr] items-center gap-2 min-[380px]:gap-3 transition-transform duration-300 hios-ease ${
            keypadOpen ? 'translate-y-0' : 'translate-y-4'
          }`}
        >
          <div />

          <div className="flex items-center gap-2.5 min-[380px]:gap-4">
            <div className="flex h-[44px] min-[380px]:h-[48px] rounded-full overflow-hidden bg-[#20d15d]">
              <RippleButton
                type="button"
                rippleColor="rgba(255, 255, 255, 0.34)"
                onClick={() => {
                  const target = dialInput.trim() || '*804#';
                  if (!dialInput.trim()) onDialInputChange(target);
                  if (preferences.vibrate) triggerHaptic(16);
                  onDial(target, 1);
                }}
                className="w-[62px] min-[380px]:w-[72px] h-full flex items-center justify-center text-white active:scale-[0.94] transition-transform cursor-pointer"
                aria-label={`Simulate call or USSD on SIM 1 (${simProfiles[1].shortName})`}
                title={`SIM 1 · ${simProfiles[1].shortName}`}
              >
                <SimCallHandset slot={1} className="w-[24px] h-[22px] min-[380px]:w-[26px] min-[380px]:h-[24px]" />
              </RippleButton>

              <div className="w-px h-full bg-white/25" aria-hidden="true" />

              <RippleButton
                type="button"
                rippleColor="rgba(255, 255, 255, 0.34)"
                onClick={() => {
                  const target = dialInput.trim() || '*804#';
                  if (!dialInput.trim()) onDialInputChange(target);
                  if (preferences.vibrate) triggerHaptic(16);
                  onDial(target, 2);
                }}
                className="w-[62px] min-[380px]:w-[72px] h-full flex items-center justify-center text-white active:scale-[0.94] transition-transform cursor-pointer"
                aria-label={`Simulate call or USSD on SIM 2 (${simProfiles[2].shortName})`}
                title={`SIM 2 · ${simProfiles[2].shortName}`}
              >
                <SimCallHandset slot={2} className="w-[24px] h-[22px] min-[380px]:w-[26px] min-[380px]:h-[24px]" />
              </RippleButton>
            </div>

            {preferences.whatsappEnhancement && (
              <RippleButton
                type="button"
                rippleColor="rgba(255, 255, 255, 0.34)"
                onClick={() => onWhatsApp(dialInput.trim() || '+251711048293')}
                className="w-[44px] h-[44px] min-[380px]:w-[48px] min-[380px]:h-[48px] rounded-full bg-[#20d15d] hover:bg-[#2ce06a] active:scale-[0.92] text-white flex items-center justify-center transition-transform cursor-pointer shrink-0"
                aria-label="Simulated WhatsApp shortcut"
                title="WhatsApp shortcut (offline simulation)"
              >
                <WhatsAppIcon className="w-[22px] h-[22px] min-[380px]:w-[24px] min-[380px]:h-[24px]" />
              </RippleButton>
            )}
          </div>

          <div className="w-[44px] min-[380px]:w-[48px]" aria-hidden="true" />
        </div>
      </div>

      {/* Single Persistent Morphing Keypad Button aligned dead-center beside the WhatsApp circle */}
      <RippleButton
        type="button"
        rippleColor={keypadOpen ? 'rgba(255, 255, 255, 0.22)' : 'rgba(77, 163, 255, 0.34)'}
        onClick={() => {
          if (preferences.vibrate) triggerHaptic(10);
          onToggleKeypad();
        }}
        className={`absolute right-2.5 min-[380px]:right-4 bottom-[clamp(10px,1.7dvh,18px)] z-30 w-[48px] h-[48px] min-[380px]:w-[52px] min-[380px]:h-[52px] rounded-full flex items-center justify-center cursor-pointer active:scale-90 transition-all duration-300 hios-ease ${
          keypadOpen
            ? 'translate-y-0 bg-transparent text-white hover:bg-white/10 shadow-none'
            : '-translate-y-1.5 bg-[#2a2a2f] text-[#4da3ff] hover:bg-[#35353b] shadow-[0_10px_28px_-6px_rgba(0,0,0,0.85)]'
        }`}
        aria-label={keypadOpen ? 'Hide keypad' : 'Show keypad'}
        title={keypadOpen ? 'Hide keypad' : 'Show keypad'}
      >
        <KeypadDotsIcon
          showTail={keypadOpen}
          className={`w-[23px] h-[23px] min-[380px]:w-[24px] min-[380px]:h-[24px] transition-transform duration-300 hios-ease ${
            keypadOpen ? 'scale-95' : 'scale-100'
          }`}
        />
      </RippleButton>
    </div>
  );
};
