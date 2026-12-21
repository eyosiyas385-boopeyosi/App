import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUp,
  ArrowUpRight,
  Info,
  MessageSquare,
  Phone,
  PhoneMissed,
  Search,
  UserPlus,
  X,
} from 'lucide-react';
import { Contact, RecentRecord, SimSlot } from '../types/dialer';
import {
  formatSamsung24hTime,
  getAvatarColor,
  getDateGroupLabel,
  matchesT9,
} from '../utils/storage';
import { FilledPersonIcon } from './HiOsIcons';
import { RippleButton } from './RippleButton';
import { SamsungOverflowMenu } from './SamsungOverflowMenu';

interface SamsungRecentsScreenProps {
  recents: RecentRecord[];
  contacts: Contact[];
  onOpenSettings: () => void;
  onOpenStudio: () => void;
  onDial: (target: string, sim: SimSlot) => void;
  onWhatsApp: (target: string) => void;
  onOpenInfo: (record: RecentRecord) => void;
  onSaveContact: (prefillPhone: string) => void;
}

/** Tiny cyan Samsung SIM badge (1 or 2) matching video 00:10-00:13 */
const CyanSimBadge: React.FC<{ slot: SimSlot }> = ({ slot }) => (
  <span
    className="inline-flex items-center justify-center w-[13px] h-[13px] rounded-[3px] bg-[#46b3d6] text-[9px] font-bold leading-none text-[#07222c] shrink-0"
    aria-label={`SIM ${slot}`}
  >
    {slot}
  </span>
);

export const SamsungRecentsScreen: React.FC<SamsungRecentsScreenProps> = ({
  recents,
  contacts,
  onOpenSettings,
  onOpenStudio,
  onDial,
  onWhatsApp,
  onOpenInfo,
  onSaveContact,
}) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const contactByPhone = useMemo(() => {
    const map = new Map<string, Contact>();
    for (const c of contacts) {
      map.set(c.phone.replace(/\s+/g, ''), c);
    }
    return map;
  }, [contacts]);

  const groupedSections = useMemo(() => {
    const q = searchOpen ? query.trim().toLowerCase() : '';
    const filtered = recents.filter((item) => {
      if (!q) return true;
      const saved = contactByPhone.get(item.target.replace(/\s+/g, ''));
      const displayName = saved?.name ?? item.label ?? '';
      return (
        item.target.replace(/\s+/g, '').toLowerCase().includes(q.replace(/\s+/g, '')) ||
        displayName.toLowerCase().includes(q) ||
        matchesT9(displayName, q)
      );
    });

    const buckets: Array<{ label: 'Today' | 'Yesterday' | 'Older'; items: RecentRecord[] }> = [
      { label: 'Today', items: [] },
      { label: 'Yesterday', items: [] },
      { label: 'Older', items: [] },
    ];

    for (const rec of filtered) {
      const grp = getDateGroupLabel(rec.timestamp);
      const bucket = buckets.find((b) => b.label === grp)!;
      bucket.items.push(rec);
    }

    return buckets.filter((b) => b.items.length > 0);
  }, [recents, searchOpen, query, contactByPhone]);

  const scrollToTop = () => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex-1 flex flex-col h-full min-h-0 bg-black text-white relative overflow-hidden">
      {/* Samsung One UI Top Header */}
      <header className="px-5 pt-[max(env(safe-area-inset-top),0.75rem)] lg:pt-4 pb-2 flex items-center justify-between gap-2 shrink-0 min-h-[56px] bg-black z-20">
        {searchOpen ? (
          <div className="flex-1 flex items-center gap-2 bg-[#1c1c20] rounded-full px-3.5 h-10 animate-screen-enter">
            <Search className="w-4 h-4 text-[#9e9ea6] shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search call logs"
              autoFocus
              className="flex-1 bg-transparent text-[14.5px] text-white placeholder:text-zinc-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                setQuery('');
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
              aria-label="Search recents"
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
          />
        </div>
      </header>

      {/* Scrollable Grouped Dark Rounded Cards matching video 00:10-00:13 */}
      <div
        ref={scrollRef}
        onScroll={(e) => setShowScrollTop(e.currentTarget.scrollTop > 180)}
        className="flex-1 min-h-0 overflow-y-auto dialer-scroll pb-16 px-1.5 space-y-3"
      >
        {groupedSections.length === 0 ? (
          <div className="h-[220px] flex items-center justify-center text-sm text-[#8e8e93]">
            No matching calls
          </div>
        ) : (
          groupedSections.map((section) => (
            <div key={section.label}>
              <p className="px-4 pt-1 pb-1.5 text-[12.5px] font-medium text-[#9e9ea6]">
                {section.label}
              </p>

              <div className="rounded-[26px] bg-[#17171a] overflow-hidden divide-y divide-white/[0.06]">
                {section.items.map((item) => {
                  const saved = contactByPhone.get(item.target.replace(/\s+/g, ''));
                  const title = item.label ?? saved?.name ?? item.target;
                  const isSaved = Boolean(saved || item.label);
                  const isMissed = item.direction === 'missed';
                  const isExpanded = expandedId === item.id;
                  const avatarBg = isSaved
                    ? getAvatarColor(title)
                    : '#93c54b';
                  const subText = saved ? saved.note || 'Mobile' : 'Unsaved';

                  return (
                    <div key={item.id} className="transition-colors">
                      <RippleButton
                        type="button"
                        rippleColor="rgba(255,255,255,0.08)"
                        onClick={() =>
                          setExpandedId((prev) => (prev === item.id ? null : item.id))
                        }
                        className="w-full px-4 py-3 flex items-center gap-3.5 text-left hover:bg-white/[0.03] cursor-pointer"
                      >
                        <div
                          className="w-[40px] h-[40px] rounded-full flex items-center justify-center text-white text-[16px] font-medium shrink-0"
                          style={{ backgroundColor: avatarBg }}
                        >
                          {isSaved ? (
                            title.charAt(0).toUpperCase()
                          ) : (
                            <FilledPersonIcon className="w-[21px] h-[21px]" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-[15.5px] leading-tight truncate tabular-nums ${
                              isMissed ? 'text-[#f06565]' : 'text-white'
                            }`}
                          >
                            {title}
                            {item.missedCount && item.missedCount > 1 && (
                              <span className="ml-1 text-[14px] opacity-90">
                                ({item.missedCount})
                              </span>
                            )}
                          </p>
                          <div className="flex items-center gap-1.5 mt-1 text-[12px] text-[#9c9ca4]">
                            {item.direction === 'missed' ? (
                              <PhoneMissed className="w-[12px] h-[12px] text-[#f06565] shrink-0" />
                            ) : item.direction === 'incoming' ? (
                              <ArrowDownLeft className="w-[13px] h-[13px] text-[#55c774] shrink-0" />
                            ) : (
                              <ArrowUpRight className="w-[13px] h-[13px] text-[#f59e42] shrink-0" />
                            )}
                            <CyanSimBadge slot={item.sim} />
                            <span className="truncate">{subText}</span>
                          </div>
                        </div>

                        <span className="text-[12.5px] text-[#9c9ca4] tabular-nums shrink-0 pl-1">
                          {formatSamsung24hTime(item.timestamp)}
                        </span>
                      </RippleButton>

                      {/* Samsung One UI Expandable Row Quick Actions */}
                      {isExpanded && (
                        <div className="px-4 pb-3 pt-1 flex items-center justify-between gap-2 bg-white/[0.02] animate-screen-enter">
                          <button
                            type="button"
                            onClick={() => onDial(item.target, 1)}
                            className="flex-1 h-9 rounded-full bg-[#242429] hover:bg-[#2e2e35] text-xs font-medium text-[#2bc866] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            SIM 1
                          </button>
                          <button
                            type="button"
                            onClick={() => onDial(item.target, 2)}
                            className="flex-1 h-9 rounded-full bg-[#242429] hover:bg-[#2e2e35] text-xs font-medium text-[#2bc866] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            SIM 2
                          </button>
                          <button
                            type="button"
                            onClick={() => onWhatsApp(item.target)}
                            className="w-9 h-9 rounded-full bg-[#242429] hover:bg-[#2e2e35] text-zinc-200 flex items-center justify-center cursor-pointer shrink-0"
                            aria-label="Message"
                          >
                            <MessageSquare className="w-4 h-4" />
                          </button>
                          {!isSaved && (
                            <button
                              type="button"
                              onClick={() => onSaveContact(item.target)}
                              className="w-9 h-9 rounded-full bg-[#242429] hover:bg-[#2e2e35] text-zinc-200 flex items-center justify-center cursor-pointer shrink-0"
                              aria-label="Add contact"
                            >
                              <UserPlus className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onOpenInfo(item)}
                            className="w-9 h-9 rounded-full bg-[#242429] hover:bg-[#2e2e35] text-zinc-200 flex items-center justify-center cursor-pointer shrink-0"
                            aria-label="Call details"
                          >
                            <Info className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Floating Scroll-to-Top Arrow Pill matching Samsung One UI video 00:12 */}
      {showScrollTop && (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll to top"
          className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 w-9 h-9 rounded-full bg-[#2d2d32]/95 border border-white/10 text-white shadow-lg flex items-center justify-center hover:bg-[#3a3a40] active:scale-90 transition-all cursor-pointer animate-screen-enter"
        >
          <ArrowUp className="w-4 h-4 stroke-[2.2]" />
        </button>
      )}
    </div>
  );
};
