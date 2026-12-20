import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { AndroidSourcePanel } from './components/AndroidSourcePanel';
import { CallInfoModal } from './components/CallInfoModal';
import { CallSimulatorModal } from './components/CallSimulatorModal';
import { ContactDetailModal } from './components/ContactDetailModal';
import { ContactModal } from './components/ContactModal';
import { HiOsContactsScreen } from './components/HiOsContactsScreen';
import { FilledClockIcon, FilledPersonIcon } from './components/HiOsIcons';
import { HiOsRecentsScreen } from './components/HiOsRecentsScreen';
import { HiOsSettingsScreen } from './components/HiOsSettingsScreen';
import { MenuBuilderPanel } from './components/MenuBuilderPanel';
import { RippleButton } from './components/RippleButton';
import { SimProfilesPanel } from './components/SimProfilesPanel';
import {
  SmsNotificationBanner,
  SmsNotificationData,
} from './components/SmsNotificationBanner';
import { UssdSimulatorModal } from './components/UssdSimulatorModal';
import { WhatsAppSimModal } from './components/WhatsAppSimModal';
import { DEFAULT_APP_STATE, formatDataAmount, isUssdCode } from './data/defaults';
import {
  AppState,
  BankProfile,
  Contact,
  DialerPreferences,
  DialerTab,
  RecentRecord,
  SimProfile,
  SimSlot,
  StudioTab,
  UssdAction,
  UssdMenu,
} from './types/dialer';
import { loadAppState, saveAppState } from './utils/storage';

type ActiveSession =
  | { kind: 'ussd'; code: string; sim: SimSlot }
  | { kind: 'call'; target: string; contactName?: string; sim: SimSlot }
  | null;

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [activeTab, setActiveTab] = useState<DialerTab>('recents');
  const [keypadOpen, setKeypadOpen] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [studioTab, setStudioTab] = useState<StudioTab>('menus');
  const [mobileStudioOpen, setMobileStudioOpen] = useState(false);
  const [dialInput, setDialInput] = useState('');
  const [session, setSession] = useState<ActiveSession>(null);
  const [contactDraft, setContactDraft] = useState<Partial<Contact> | null>(null);
  const [selectedContactId, setSelectedContactId] = useState<string | null>(null);
  const [selectedRecent, setSelectedRecent] = useState<RecentRecord | null>(null);
  const [whatsAppTarget, setWhatsAppTarget] = useState<string | null>(null);
  const [menuCodePrefill, setMenuCodePrefill] = useState<string | null>(null);
  const [smsNotification, setSmsNotification] = useState<SmsNotificationData | null>(null);
  const smsDelayTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  useEffect(() => {
    return () => {
      if (smsDelayTimerRef.current) window.clearTimeout(smsDelayTimerRef.current);
    };
  }, []);

  const handleScheduleSms = useCallback((sender: string, body: string, delayMs: number) => {
    if (smsDelayTimerRef.current) window.clearTimeout(smsDelayTimerRef.current);
    smsDelayTimerRef.current = window.setTimeout(() => {
      setSmsNotification({
        id: `sms-${Date.now()}`,
        sender,
        body,
      });
    }, delayMs);
  }, []);

  const contactByPhone = useMemo(() => {
    const map = new Map<string, Contact>();
    for (const c of state.contacts) {
      map.set(c.phone.replace(/\s+/g, ''), c);
    }
    return map;
  }, [state.contacts]);

  const selectedContact = useMemo(
    () => state.contacts.find((c) => c.id === selectedContactId) ?? null,
    [state.contacts, selectedContactId]
  );

  const handleDial = useCallback(
    (rawTarget: string, sim: SimSlot) => {
      const target = rawTarget.trim();
      if (!target) return;
      if (isUssdCode(target)) {
        setSession({ kind: 'ussd', code: target, sim });
      } else {
        const matchedContact = contactByPhone.get(target.replace(/\s+/g, ''));
        setSession({
          kind: 'call',
          target,
          contactName: matchedContact?.name,
          sim,
        });
      }
    },
    [contactByPhone]
  );

  const handleApplyUssdAction = useCallback(
    (
      slot: SimSlot,
      action: UssdAction,
      textInput?: string
    ): { ok: boolean; error?: string; amount?: number } => {
      const current = state.simProfiles[slot];
      const bank = state.bankProfile;

      if (action.type === 'buy_bundle') {
        const cost = action.cost ?? 0;
        if (current.balance < cost) {
          return {
            ok: false,
            error: `Insufficient simulated balance (${current.balance.toFixed(2)} ${current.currency}).`,
          };
        }
        const updatedSim: SimProfile = {
          ...current,
          balance: Math.max(0, Number((current.balance - cost).toFixed(2))),
          dataMb: current.dataMb + (action.dataMb ?? 0),
          smsCount: current.smsCount + (action.sms ?? 0),
        };
        setState((prev) => ({
          ...prev,
          simProfiles: { ...prev.simProfiles, [slot]: updatedSim },
        }));
        return { ok: true, amount: cost };
      }

      if (action.type === 'top_up') {
        const add = action.airtime ?? 0;
        const updatedSim: SimProfile = {
          ...current,
          balance: Number((current.balance + add).toFixed(2)),
        };
        setState((prev) => ({
          ...prev,
          simProfiles: { ...prev.simProfiles, [slot]: updatedSim },
        }));
        return { ok: true, amount: add };
      }

      if (action.type === 'transfer_amount') {
        const parsed = Number((textInput ?? '').replace(/[^\d.]/g, ''));
        if (!Number.isFinite(parsed) || parsed <= 0) {
          return { ok: false, error: 'Enter a valid amount greater than 0.' };
        }
        if (current.balance < parsed) {
          return {
            ok: false,
            error: `Insufficient balance (${current.balance.toFixed(2)} ${current.currency}).`,
          };
        }
        const updatedSim: SimProfile = {
          ...current,
          balance: Number((current.balance - parsed).toFixed(2)),
        };
        setState((prev) => ({
          ...prev,
          simProfiles: { ...prev.simProfiles, [slot]: updatedSim },
        }));
        return { ok: true, amount: parsed };
      }

      if (action.type === 'bank_transfer') {
        const parsed = Number((textInput ?? '').replace(/[^\d.]/g, ''));
        if (!Number.isFinite(parsed) || parsed <= 0) {
          return { ok: false, error: 'Enter a valid amount greater than 0.' };
        }
        if (bank.balance < parsed) {
          return {
            ok: false,
            error: `Insufficient bank balance (${bank.balance.toFixed(2)} ${bank.currency}).`,
          };
        }
        setState((prev) => ({
          ...prev,
          bankProfile: {
            ...prev.bankProfile,
            balance: Number((prev.bankProfile.balance - parsed).toFixed(2)),
          },
        }));
        return { ok: true, amount: parsed };
      }

      if (action.type === 'bank_own_transfer') {
        const parsed = Number((textInput ?? '').replace(/[^\d.]/g, ''));
        if (!Number.isFinite(parsed) || parsed <= 0) {
          return { ok: false, error: 'Enter a valid amount greater than 0.' };
        }
        if (bank.balance < parsed) {
          return {
            ok: false,
            error: `Insufficient bank balance (${bank.balance.toFixed(2)} ${bank.currency}).`,
          };
        }
        setState((prev) => ({
          ...prev,
          bankProfile: {
            ...prev.bankProfile,
            balance: Number((prev.bankProfile.balance - parsed).toFixed(2)),
            savingsBalance: Number((prev.bankProfile.savingsBalance + parsed).toFixed(2)),
          },
        }));
        return { ok: true, amount: parsed };
      }

      if (action.type === 'bank_airtime') {
        const parsed = Number((textInput ?? '').replace(/[^\d.]/g, ''));
        if (!Number.isFinite(parsed) || parsed <= 0) {
          return { ok: false, error: 'Enter a valid amount greater than 0.' };
        }
        if (bank.balance < parsed) {
          return {
            ok: false,
            error: `Insufficient bank balance (${bank.balance.toFixed(2)} ${bank.currency}).`,
          };
        }
        setState((prev) => ({
          ...prev,
          bankProfile: {
            ...prev.bankProfile,
            balance: Number((prev.bankProfile.balance - parsed).toFixed(2)),
          },
          simProfiles: {
            ...prev.simProfiles,
            [slot]: {
              ...prev.simProfiles[slot],
              balance: Number((prev.simProfiles[slot].balance + parsed).toFixed(2)),
            },
          },
        }));
        return { ok: true, amount: parsed };
      }

      return { ok: true };
    },
    [state.simProfiles, state.bankProfile]
  );

  /** Only voice calls are saved to Recents (USSD sessions are never logged here) */
  const appendCallLog = useCallback(
    (entry: {
      target: string;
      label?: string;
      location?: string;
      direction: RecentRecord['direction'];
      hd?: boolean;
      sim: SimSlot;
      responsePreview: string;
      durationSec?: number;
    }) => {
      if (isUssdCode(entry.target)) return;
      setState((prev) => ({
        ...prev,
        recents: [
          {
            id: `r-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            target: entry.target,
            label: entry.label,
            location: entry.location,
            direction: entry.direction,
            hd: entry.hd,
            sim: entry.sim,
            timestamp: Date.now(),
            responsePreview: entry.responsePreview,
            durationSec: entry.durationSec,
          },
          ...prev.recents,
        ].slice(0, 200),
      }));
    },
    []
  );

  const handleSaveContact = (data: Omit<Contact, 'id'>, existingId?: string) => {
    setState((prev) => {
      if (existingId) {
        return {
          ...prev,
          contacts: prev.contacts.map((c) =>
            c.id === existingId ? { ...c, ...data } : c
          ),
        };
      }
      return {
        ...prev,
        contacts: [{ id: `c-${Date.now()}`, ...data }, ...prev.contacts],
      };
    });
  };

  const handleSaveMenu = (menu: UssdMenu) => {
    setState((prev) => {
      const exists = prev.ussdMenus.some((m) => m.id === menu.id);
      return {
        ...prev,
        ussdMenus: exists
          ? prev.ussdMenus.map((m) => (m.id === menu.id ? menu : m))
          : [menu, ...prev.ussdMenus],
      };
    });
  };

  const handleDeleteMenu = (id: string) => {
    setState((prev) => ({
      ...prev,
      ussdMenus: prev.ussdMenus.filter((m) => m.id !== id),
    }));
  };

  const handleUpdateSim = (slot: SimSlot, updated: SimProfile) => {
    setState((prev) => ({
      ...prev,
      simProfiles: { ...prev.simProfiles, [slot]: updated },
    }));
  };

  const handleUpdateBank = (bankProfile: BankProfile) => {
    setState((prev) => ({ ...prev, bankProfile }));
  };

  const handleUpdatePreferences = (preferences: DialerPreferences) => {
    setState((prev) => ({ ...prev, preferences }));
  };

  const handleResetDefaults = () => {
    setState(DEFAULT_APP_STATE);
    setDialInput('');
  };

  const openSettingsStudio = () => {
    setSettingsOpen(true);
  };

  const openStudioTab = (tab: StudioTab) => {
    setStudioTab(tab);
    if (window.innerWidth < 1024) {
      setMobileStudioOpen(true);
    } else {
      setSettingsOpen(false);
    }
  };

  const openMenuCreatorForCode = (code: string) => {
    setMenuCodePrefill(code);
    setStudioTab('menus');
    if (window.innerWidth < 1024) {
      setMobileStudioOpen(true);
    }
  };

  const studioContent = (
    <div className="flex flex-col h-full">
      <div className="grid grid-cols-3 gap-1 p-1 bg-[#111114] rounded-xl mb-5 shrink-0">
        {(
          [
            { id: 'menus', label: 'USSD Menus' },
            { id: 'sims', label: 'SIM & Bank' },
            { id: 'android', label: 'Kotlin Source' },
          ] as Array<{ id: StudioTab; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setStudioTab(tab.id)}
            className={`h-9 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              studioTab === tab.id
                ? 'bg-[#232329] text-white'
                : 'text-zinc-500 hover:text-zinc-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto dialer-scroll pr-1">
        {studioTab === 'menus' && (
          <MenuBuilderPanel
            ussdMenus={state.ussdMenus}
            onTestMenu={(code, sim) => {
              setDialInput(code);
              setActiveTab('recents');
              setKeypadOpen(true);
              setMobileStudioOpen(false);
              handleDial(code, sim);
            }}
            onSaveMenu={handleSaveMenu}
            onDeleteMenu={handleDeleteMenu}
            editingCodePrefill={menuCodePrefill}
            onConsumePrefill={() => setMenuCodePrefill(null)}
          />
        )}
        {studioTab === 'sims' && (
          <SimProfilesPanel
            simProfiles={state.simProfiles}
            bankProfile={state.bankProfile}
            preferences={state.preferences}
            onUpdateSim={handleUpdateSim}
            onUpdateBank={handleUpdateBank}
            onUpdatePreferences={handleUpdatePreferences}
            onResetDefaults={handleResetDefaults}
          />
        )}
        {studioTab === 'android' && <AndroidSourcePanel />}
      </div>
    </div>
  );

  return (
    <div className="h-dvh overflow-hidden lg:h-auto lg:min-h-dvh lg:overflow-auto bg-black text-white flex flex-col lg:items-center lg:justify-center lg:px-8 lg:py-6">
      <main className="w-full h-full min-h-0 lg:h-auto lg:flex-none lg:max-w-6xl lg:grid lg:grid-cols-[376px_1fr] lg:gap-10 lg:items-stretch flex flex-col">
        {/* Left: TECNO HiOS Phone App Replica — locked to screen height so FAB & bottom nav stay permanently visible */}
        <section
          aria-label="TECNO Offline Dialer"
          className="flex flex-col h-full min-h-0 max-h-dvh lg:h-[780px] lg:max-h-[780px] lg:rounded-[34px] bg-black lg:border lg:border-white/[0.12] overflow-hidden relative"
        >
          {/* Exact Android Heads-Up CBE SMS Notification Banner — sits over Recents header above All / Missed Calls, stays visible even after USSD closes */}
          {smsNotification && (
            <SmsNotificationBanner
              key={smsNotification.id}
              notification={smsNotification}
              onDismiss={() => setSmsNotification(null)}
            />
          )}

          <div
            key={settingsOpen ? 'settings' : activeTab}
            className="flex-1 min-h-0 flex flex-col overflow-hidden bg-black animate-screen-enter relative"
          >
            {settingsOpen ? (
              <HiOsSettingsScreen
                preferences={state.preferences}
                simProfiles={state.simProfiles}
                bankProfile={state.bankProfile}
                onUpdatePreferences={handleUpdatePreferences}
                onUpdateSim={handleUpdateSim}
                onUpdateBank={handleUpdateBank}
                onOpenStudio={openStudioTab}
                onResetDefaults={handleResetDefaults}
                onBack={() => setSettingsOpen(false)}
              />
            ) : activeTab === 'recents' ? (
              <HiOsRecentsScreen
                recents={state.recents}
                contacts={state.contacts}
                ussdMenus={state.ussdMenus}
                simProfiles={state.simProfiles}
                preferences={state.preferences}
                dialInput={dialInput}
                onDialInputChange={setDialInput}
                keypadOpen={keypadOpen}
                onToggleKeypad={() => setKeypadOpen((o) => !o)}
                onSetKeypadOpen={setKeypadOpen}
                onOpenSettings={openSettingsStudio}
                onDial={handleDial}
                onWhatsApp={(target) => setWhatsAppTarget(target)}
                onOpenInfo={(rec) => setSelectedRecent(rec)}
                onSaveContact={(phone) => setContactDraft({ phone })}
              />
            ) : (
              <HiOsContactsScreen
                contacts={state.contacts}
                onOpenSettings={openSettingsStudio}
                onAddContact={() => setContactDraft({})}
                onOpenContact={(contact) => setSelectedContactId(contact.id)}
                onToggleFavorite={(id) =>
                  setState((prev) => ({
                    ...prev,
                    contacts: prev.contacts.map((c) =>
                      c.id === id ? { ...c, favorite: !c.favorite } : c
                    ),
                  }))
                }
              />
            )}
          </div>

          {/* Exact TECNO HiOS 2-Tab Bottom Navigation (hidden inside Settings screen just like video 00:39) */}
          {!settingsOpen && (
            <nav
              aria-label="Dialer navigation"
              className="min-h-[60px] pt-1 pb-[max(env(safe-area-inset-bottom),0.5rem)] shrink-0 bg-black border-t border-white/[0.08] grid grid-cols-2 items-center z-30"
            >
              <RippleButton
                type="button"
                rippleColor="rgba(43, 127, 255, 0.2)"
                onClick={() => setActiveTab('recents')}
                className={`h-full flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                  activeTab === 'recents'
                    ? 'text-[#2b7fff]'
                    : 'text-[#8e8e93] hover:text-zinc-300'
                }`}
                aria-current={activeTab === 'recents' ? 'page' : undefined}
              >
                <span className={activeTab === 'recents' ? 'animate-nav-pop inline-flex' : 'inline-flex'}>
                  <FilledClockIcon className="w-[23px] h-[23px]" />
                </span>
                <span className="text-[10px] font-medium leading-none mt-0.5">
                  Recents
                </span>
              </RippleButton>

              <RippleButton
                type="button"
                rippleColor="rgba(43, 127, 255, 0.2)"
                onClick={() => setActiveTab('contacts')}
                className={`h-full flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                  activeTab === 'contacts'
                    ? 'text-[#2b7fff]'
                    : 'text-[#8e8e93] hover:text-zinc-300'
                }`}
                aria-current={activeTab === 'contacts' ? 'page' : undefined}
              >
                <span className={activeTab === 'contacts' ? 'animate-nav-pop inline-flex' : 'inline-flex'}>
                  <FilledPersonIcon className="w-[23px] h-[23px]" />
                </span>
                <span className="text-[10px] font-medium leading-none mt-0.5">
                  Contacts
                </span>
              </RippleButton>
            </nav>
          )}
        </section>

        {/* Right: Desktop Offline USSD Studio */}
        <section
          aria-label="Offline USSD Studio"
          className="hidden lg:flex flex-col h-[780px] rounded-[28px] bg-[#09090b] border border-white/[0.08] p-6 overflow-hidden"
        >
          <div className="flex items-end justify-between gap-6 pb-5 border-b border-white/[0.06] mb-5 shrink-0">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-white">
                TECNO Offline Dialer Studio
              </h2>
              <p className="text-xs text-[#8e8e93] mt-1">
                Call logs saved locally (calls only) · Offline CBE & telecom USSD simulator
              </p>
            </div>
            <div className="flex items-center gap-5 text-right shrink-0">
              {([1, 2] as SimSlot[]).map((slot) => {
                const sim = state.simProfiles[slot];
                return (
                  <div key={slot}>
                    <p className="text-[11px] text-[#8e8e93]">
                      SIM {slot} · {sim.shortName}
                    </p>
                    <p className="font-mono text-sm font-medium text-white tabular-nums">
                      {sim.balance.toFixed(2)} {sim.currency}
                      <span className="text-zinc-500 font-normal">
                        {' '}· {formatDataAmount(sim.dataMb)}
                      </span>
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex-1 min-h-0">{studioContent}</div>
        </section>
      </main>

      {/* Mobile Full-Screen Settings / USSD Studio Drawer */}
      {mobileStudioOpen && (
        <div
          className="fixed inset-0 z-40 bg-black flex flex-col lg:hidden animate-ussd-enter"
          role="dialog"
          aria-modal="true"
          aria-label="Settings and USSD Studio"
        >
          <div className="min-h-[56px] pt-[max(env(safe-area-inset-top),0.5rem)] pb-2 px-4 flex items-center justify-between border-b border-white/[0.08] shrink-0">
            <h2 className="text-base font-semibold text-white">
              Settings & USSD Studio
            </h2>
            <button
              type="button"
              onClick={() => setMobileStudioOpen(false)}
              className="w-10 h-10 rounded-full flex items-center justify-center text-zinc-300 hover:text-white hover:bg-white/10 cursor-pointer"
              aria-label="Close studio"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 min-h-0 p-4 overflow-hidden">{studioContent}</div>
        </div>
      )}

      {/* Interactive USSD Simulator Dialog — does NOT save to Recents */}
      {session?.kind === 'ussd' && (
        <UssdSimulatorModal
          code={session.code}
          simSlot={session.sim}
          simProfiles={state.simProfiles}
          bankProfile={state.bankProfile}
          ussdMenus={state.ussdMenus}
          onApplyAction={handleApplyUssdAction}
          onCreateMenuForCode={openMenuCreatorForCode}
          onScheduleSms={handleScheduleSms}
          onClose={() => {
            setSession(null);
            setDialInput('');
          }}
        />
      )}

      {/* Simulated Offline Call Screen — saves call record locally to Recents */}
      {session?.kind === 'call' && (
        <CallSimulatorModal
          target={session.target}
          contactName={session.contactName}
          simSlot={session.sim}
          simProfile={state.simProfiles[session.sim]}
          onEnd={(durationSec) => {
            const mins = String(Math.floor(durationSec / 60)).padStart(2, '0');
            const secs = String(durationSec % 60).padStart(2, '0');
            appendCallLog({
              target: session.target,
              label: session.contactName,
              location: session.contactName ? 'Saved Contact' : 'Unknown',
              direction: 'outgoing',
              hd: true,
              sim: session.sim,
              durationSec,
              responsePreview: `Outgoing call · ${mins}:${secs}`,
            });
            setSession(null);
          }}
        />
      )}

      {/* Call Details Modal */}
      {selectedRecent && (
        <CallInfoModal
          record={selectedRecent}
          contact={contactByPhone.get(selectedRecent.target.replace(/\s+/g, ''))}
          simProfiles={state.simProfiles}
          onDial={handleDial}
          onWhatsApp={(t) => setWhatsAppTarget(t)}
          onSaveContact={(phone) => setContactDraft({ phone })}
          onDelete={(id) =>
            setState((prev) => ({
              ...prev,
              recents: prev.recents.filter((r) => r.id !== id),
            }))
          }
          onClose={() => setSelectedRecent(null)}
        />
      )}

      {/* Contact Details Modal */}
      {selectedContact && (
        <ContactDetailModal
          contact={selectedContact}
          simProfiles={state.simProfiles}
          onDial={handleDial}
          onWhatsApp={(t) => setWhatsAppTarget(t)}
          onEdit={(c) => setContactDraft(c)}
          onToggleFavorite={(id) =>
            setState((prev) => ({
              ...prev,
              contacts: prev.contacts.map((c) =>
                c.id === id ? { ...c, favorite: !c.favorite } : c
              ),
            }))
          }
          onDelete={(id) =>
            setState((prev) => ({
              ...prev,
              contacts: prev.contacts.filter((c) => c.id !== id),
            }))
          }
          onClose={() => setSelectedContactId(null)}
        />
      )}

      {/* WhatsApp Offline Shortcut Simulation */}
      {whatsAppTarget && (
        <WhatsAppSimModal
          target={whatsAppTarget}
          contactName={contactByPhone.get(whatsAppTarget.replace(/\s+/g, ''))?.name}
          onClose={() => setWhatsAppTarget(null)}
        />
      )}

      {/* Contact Create / Edit Modal */}
      {contactDraft !== null && (
        <ContactModal
          initial={contactDraft}
          onSave={handleSaveContact}
          onClose={() => setContactDraft(null)}
        />
      )}
    </div>
  );
}
