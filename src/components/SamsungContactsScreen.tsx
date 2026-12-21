import React, { useMemo, useRef, useState } from 'react';
import { ArrowUp, Plus, Search, Users, X } from 'lucide-react';
import { Contact } from '../types/dialer';
import { getAvatarColor } from '../utils/storage';
import { FilledPersonIcon } from './HiOsIcons';
import { RippleButton } from './RippleButton';
import { SamsungOverflowMenu } from './SamsungOverflowMenu';

interface SamsungContactsScreenProps {
  contacts: Contact[];
  onOpenSettings: () => void;
  onOpenStudio: () => void;
  onAddContact: () => void;
  onOpenContact: (contact: Contact) => void;
}

const INDEX_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export const SamsungContactsScreen: React.FC<SamsungContactsScreenProps> = ({
  contacts,
  onOpenSettings,
  onOpenStudio,
  onAddContact,
  onOpenContact,
}) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const sections = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = contacts
      .filter((c) => {
        if (!q) return true;
        return (
          c.name.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q) ||
          (c.note ?? '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.name.localeCompare(b.name));

    const map = new Map<string, Contact[]>();
    for (const c of filtered) {
      const first = c.name.trim().charAt(0).toUpperCase();
      const key = /[A-Z]/.test(first) ? first : '#';
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(c);
    }

    return Array.from(map.entries()).sort(([a], [b]) => {
      if (a === '#') return 1;
      if (b === '#') return -1;
      return a.localeCompare(b);
    });
  }, [contacts, query]);

  const jumpToLetter = (letter: string) => {
    const el = sectionRefs.current[letter];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full min-h-0 bg-black text-white relative overflow-hidden">
      {/* Samsung One UI Contacts Top Bar matching video 00:15 */}
      <header className="px-5 pt-[max(env(safe-area-inset-top),1.25rem)] lg:pt-4 pb-2 flex items-center justify-between gap-2 shrink-0 min-h-[54px] bg-black z-20">
        {searchOpen ? (
          <div className="flex-1 flex items-center gap-2 bg-[#1c1c20] rounded-full px-3.5 h-10 animate-screen-enter">
            <Search className="w-4 h-4 text-[#9e9ea6] shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search contacts"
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
            <>
              <RippleButton
                type="button"
                onClick={onAddContact}
                className="w-9 h-9 rounded-full flex items-center justify-center text-white hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
                aria-label="Add contact"
              >
                <Plus className="w-[22px] h-[22px] stroke-[2]" />
              </RippleButton>
              <RippleButton
                type="button"
                onClick={() => setSearchOpen(true)}
                className="w-9 h-9 rounded-full flex items-center justify-center text-white hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
                aria-label="Search contacts"
              >
                <Search className="w-[21px] h-[21px] stroke-[2]" />
              </RippleButton>
            </>
          )}
          <SamsungOverflowMenu
            open={menuOpen}
            onToggle={() => setMenuOpen((o) => !o)}
            onClose={() => setMenuOpen(false)}
            onOpenSettings={onOpenSettings}
            onOpenStudio={onOpenStudio}
            onAddContact={onAddContact}
          />
        </div>
      </header>

      {/* Scrollable Contacts with right-side A-Z fast index scrubber */}
      <div className="flex-1 min-h-0 relative flex">
        <div
          ref={scrollRef}
          onScroll={(e) => setShowScrollTop(e.currentTarget.scrollTop > 180)}
          className="flex-1 min-h-0 overflow-y-auto no-scrollbar pb-16 pl-1.5 pr-6 space-y-3"
        >
          {/* Me Card */}
          {!query.trim() && (
            <>
              <div>
                <p className="px-4 pb-1 text-[12px] font-medium text-[#9e9ea6]">Me</p>
                <div className="rounded-[24px] bg-[#17171a] overflow-hidden">
                  <RippleButton
                    type="button"
                    onClick={onOpenSettings}
                    className="w-full px-4 py-2.5 flex items-center gap-3.5 text-left hover:bg-white/[0.03] cursor-pointer"
                  >
                    <div className="w-[38px] h-[38px] rounded-full bg-[#b48cf2] text-white flex items-center justify-center shrink-0">
                      <FilledPersonIcon className="w-[20px] h-[20px]" />
                    </div>
                    <span className="text-[15.5px] text-white">Your name</span>
                  </RippleButton>
                </div>
              </div>

              {/* Groups Card */}
              <div>
                <p className="px-4 pb-1 text-[12px] font-medium text-[#9e9ea6]">Groups</p>
                <div className="rounded-[24px] bg-[#17171a] overflow-hidden">
                  <div className="w-full px-4 py-3 flex items-center gap-3.5">
                    <div className="w-[38px] h-[38px] rounded-full bg-[#2b2b30] text-zinc-200 flex items-center justify-center shrink-0">
                      <Users className="w-[18px] h-[18px]" />
                    </div>
                    <span className="text-[15.5px] text-white">Groups</span>
                    <span className="ml-auto text-[12px] text-[#8e8e93] tabular-nums pr-1">
                      {contacts.length}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Alphabetical Rounded Cards */}
          {sections.length === 0 ? (
            <div className="h-[180px] flex items-center justify-center text-sm text-[#8e8e93]">
              No matching contacts
            </div>
          ) : (
            sections.map(([letter, list]) => (
              <div
                key={letter}
                ref={(el) => {
                  sectionRefs.current[letter] = el;
                }}
              >
                <p className="px-4 pb-1 text-[12px] font-medium text-[#9e9ea6]">
                  {letter}
                </p>
                <div className="rounded-[24px] bg-[#17171a] overflow-hidden divide-y divide-white/[0.06]">
                  {list.map((contact) => {
                    const initial = contact.name.trim().charAt(0).toUpperCase() || '#';
                    return (
                      <RippleButton
                        key={contact.id}
                        type="button"
                        rippleColor="rgba(255,255,255,0.08)"
                        onClick={() => onOpenContact(contact)}
                        className="w-full px-4 py-2.5 flex items-center gap-3.5 text-left hover:bg-white/[0.03] cursor-pointer"
                      >
                        <div
                          className="w-[38px] h-[38px] rounded-full flex items-center justify-center text-white text-[15px] font-medium shrink-0"
                          style={{ backgroundColor: getAvatarColor(contact.name) }}
                        >
                          {initial}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[15.5px] text-white truncate">
                            {contact.name}
                          </p>
                        </div>
                      </RippleButton>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Right-Side A-Z Fast Index Scrubber matching Samsung One UI video 00:15-00:16 */}
        <nav
          aria-label="Contact alphabet index"
          className="absolute right-0.5 inset-y-2 w-5 flex flex-col items-center justify-center gap-[1px] select-none z-10"
        >
          {INDEX_LETTERS.map((letter) => (
            <button
              key={letter}
              type="button"
              onClick={() => jumpToLetter(letter)}
              className="w-full text-center text-[8.5px] leading-[1.2] font-medium text-[#8e8e93] hover:text-white active:text-[#2bc866] cursor-pointer"
            >
              {letter}
            </button>
          ))}
        </nav>

        {/* Floating Scroll-to-Top Arrow Pill */}
        {showScrollTop && (
          <button
            type="button"
            onClick={() => scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Scroll to top"
            className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 w-9 h-9 rounded-full bg-[#2d2d32]/95 border border-white/10 text-white shadow-lg flex items-center justify-center hover:bg-[#3a3a40] active:scale-90 transition-all cursor-pointer animate-screen-enter"
          >
            <ArrowUp className="w-4 h-4 stroke-[2.2]" />
          </button>
        )}
      </div>
    </div>
  );
};
