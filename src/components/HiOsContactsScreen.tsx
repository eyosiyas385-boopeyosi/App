import React, { useMemo, useState } from 'react';
import { Plus, Search, Star, X } from 'lucide-react';
import { Contact } from '../types/dialer';
import { HiOsSettingsIcon } from './HiOsIcons';
import { RippleButton } from './RippleButton';

interface HiOsContactsScreenProps {
  contacts: Contact[];
  onOpenSettings: () => void;
  onAddContact: () => void;
  onOpenContact: (contact: Contact) => void;
  onToggleFavorite: (id: string) => void;
}

export const HiOsContactsScreen: React.FC<HiOsContactsScreenProps> = ({
  contacts,
  onOpenSettings,
  onAddContact,
  onOpenContact,
  onToggleFavorite,
}) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [scrollTop, setScrollTop] = useState(0);

  const collapseProgress = searchOpen ? 1 : Math.min(1, Math.max(0, scrollTop / 56));

  const { favorites, others } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = contacts
      .filter((c) => {
        if (!q) return true;
        return (
          c.name.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q) ||
          (c.note ?? '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.name.localeCompare(b.name));

    return {
      favorites: list.filter((c) => c.favorite),
      others: list.filter((c) => !c.favorite),
    };
  }, [contacts, query]);

  const renderRow = (contact: Contact) => {
    const initials = contact.name
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('');

    return (
      <div
        key={contact.id}
        className="flex items-center hover:bg-white/[0.04] transition-colors"
      >
        <RippleButton
          type="button"
          rippleColor="rgba(255,255,255,0.12)"
          onClick={() => onOpenContact(contact)}
          className="flex-1 min-w-0 flex items-center gap-3.5 text-left pl-5 pr-2 py-3 cursor-pointer"
        >
          <div className="w-10 h-10 rounded-full bg-[#1b1b20] text-zinc-200 text-xs font-semibold flex items-center justify-center shrink-0">
            {initials || '#'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[14.5px] text-white font-medium truncate">
              {contact.name}
            </p>
            <p className="text-[12px] text-[#8e8e93] truncate tabular-nums">
              {contact.phone}
              {contact.note ? ` · ${contact.note}` : ''}
            </p>
          </div>
        </RippleButton>

        <RippleButton
          type="button"
          onClick={() => onToggleFavorite(contact.id)}
          className="w-9 h-9 mr-3 rounded-full flex items-center justify-center text-zinc-500 hover:text-amber-400 active:scale-90 transition-transform cursor-pointer shrink-0"
          aria-label={contact.favorite ? 'Unfavorite contact' : 'Favorite contact'}
        >
          <Star
            className={`w-4 h-4 ${
              contact.favorite ? 'fill-amber-400 text-amber-400' : ''
            }`}
          />
        </RippleButton>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-black text-white relative overflow-hidden">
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
            Contacts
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
                placeholder="Search contacts or codes"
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
              aria-label="Search contacts"
            >
              <Search className="w-[22px] h-[22px] stroke-[2]" />
            </RippleButton>
          )}

          <RippleButton
            type="button"
            onClick={onOpenSettings}
            className="w-10 h-10 rounded-full flex items-center justify-center text-zinc-200 hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
            aria-label="Open settings and USSD simulator studio"
          >
            <HiOsSettingsIcon className="w-[23px] h-[23px]" />
          </RippleButton>
        </div>
      </div>

      {/* Smooth Collapsing Large Title */}
      <div
        className="overflow-hidden shrink-0 bg-black z-10 transition-[height,opacity] duration-200 hios-ease"
        style={{
          height: searchOpen ? 0 : Math.max(0, 44 * (1 - collapseProgress)),
          opacity: searchOpen ? 0 : Math.max(0, 1 - collapseProgress * 1.35),
        }}
        aria-hidden="true"
      >
        <div
          className="px-6 pt-0.5 pb-2 flex items-baseline justify-between will-change-transform"
          style={{
            transform: `translateY(${-collapseProgress * 12}px) scale(${1 - collapseProgress * 0.12})`,
            transformOrigin: 'left center',
          }}
        >
          <p className="text-[28px] font-medium tracking-[-0.02em] leading-none text-white">
            Contacts
          </p>
          <span className="text-[11px] text-[#8e8e93] tabular-nums">
            {contacts.length} saved
          </span>
        </div>
      </div>

      {/* Contact List */}
      <div
        className="flex-1 min-h-0 overflow-y-auto dialer-scroll pb-24"
        onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
      >
        {favorites.length === 0 && others.length === 0 ? (
          <div className="h-[220px] flex flex-col items-center justify-center px-6 text-center animate-screen-enter">
            <p className="text-sm text-zinc-300 font-medium">No contacts found</p>
            <p className="text-xs text-[#8e8e93] mt-1">
              Add a phone number or USSD shortcut to keep it offline.
            </p>
          </div>
        ) : (
          <div className="space-y-3 pt-1">
            {favorites.length > 0 && (
              <section>
                <p className="px-5 py-1.5 text-[12px] font-medium text-[#8e8e93]">
                  Favorites
                </p>
                <div>{favorites.map(renderRow)}</div>
              </section>
            )}
            {others.length > 0 && (
              <section>
                <p className="px-5 py-1.5 text-[12px] font-medium text-[#8e8e93]">
                  All Contacts
                </p>
                <div>{others.map(renderRow)}</div>
              </section>
            )}
          </div>
        )}
      </div>

      {/* HiOS Green Floating Add Contact Button with ripple */}
      <RippleButton
        type="button"
        rippleColor="rgba(255,255,255,0.34)"
        onClick={onAddContact}
        className="hios-fab-btn absolute right-5 bottom-5 w-[54px] h-[54px] rounded-full bg-[#20d15d] hover:bg-[#2ce06a] active:scale-90 text-white flex items-center justify-center shadow-[0_8px_24px_-4px_rgba(32,209,93,0.55)] cursor-pointer"
        aria-label="Add new contact"
      >
        <Plus className="w-6 h-6 stroke-[2.4]" />
      </RippleButton>
    </div>
  );
};
