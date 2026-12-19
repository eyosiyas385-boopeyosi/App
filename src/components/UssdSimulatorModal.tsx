import React, { useEffect, useRef, useState } from 'react';
import { renderTemplate } from '../data/defaults';
import { BankProfile, SimProfile, SimSlot, UssdAction, UssdMenu, UssdNode } from '../types/dialer';
import { RippleButton } from './RippleButton';

interface UssdSimulatorModalProps {
  code: string;
  simSlot: SimSlot;
  simProfiles: Record<SimSlot, SimProfile>;
  bankProfile: BankProfile;
  ussdMenus: UssdMenu[];
  onApplyAction: (
    slot: SimSlot,
    action: UssdAction,
    textInput?: string
  ) => { ok: boolean; error?: string; amount?: number };
  onCreateMenuForCode: (code: string) => void;
  onClose: () => void;
}

interface HistoryFrame {
  nodeId: string;
  lastInput?: string;
  lastAmount?: number;
  overrideMessage?: string;
}

const FICTIONAL_RECIPIENTS = [
  'Abebe Kebede Tola',
  'Mekdes Hailu Bekele',
  'Biruk Solomon Girma',
  'Hanna Worku Desta',
  'Nahom Tesfaye Alemu',
];

function generateFakeRef(): string {
  const chars = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let s = 'FT';
  for (let i = 0; i < 10; i++) {
    s += chars[Math.floor(Math.random() * chars.length)];
  }
  return s;
}

/** Exact two-dot rotating white orbital loader matching TECNO HiOS USSD */
const TwoDotLoader: React.FC = () => (
  <div
    className="relative w-8 h-8 shrink-0 animate-two-dot-spin"
    aria-hidden="true"
  >
    <span className="absolute top-[2px] left-1/2 -translate-x-1/2 w-[7px] h-[7px] rounded-full bg-[#e4e4e7]" />
    <span className="absolute bottom-[2px] left-1/2 -translate-x-1/2 w-[7px] h-[7px] rounded-full bg-[#e4e4e7]" />
  </div>
);

export const UssdSimulatorModal: React.FC<UssdSimulatorModalProps> = ({
  code,
  simSlot,
  simProfiles,
  bankProfile,
  ussdMenus,
  onApplyAction,
  onCreateMenuForCode,
  onClose,
}) => {
  const [phase, setPhase] = useState<'loading' | 'active' | 'unknown'>('loading');
  const [menu, setMenu] = useState<UssdMenu | null>(null);
  const [stack, setStack] = useState<HistoryFrame[]>([]);
  const [reply, setReply] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const customReceiver = bankProfile.receiverName?.trim();
  const [sessionVars, setSessionVars] = useState<Record<string, string>>({
    recipientName: customReceiver || 'Abebe Kebede Tola',
    recipientLast4: '8421',
    amountRaw: '0',
    total: '0.61',
    remark: 'Transfer',
    refCode: 'FT26SIM8421Q',
  });
  const [smsToast, setSmsToast] = useState<{ title: string; body: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const pendingTimerRef = useRef<number | null>(null);
  const smsTimerRef = useRef<number | null>(null);

  const activeSim = simProfiles[simSlot];
  const otherSim = simProfiles[simSlot === 1 ? 2 : 1];

  // Clear timers on unmount
  useEffect(() => {
    return () => {
      if (pendingTimerRef.current) window.clearTimeout(pendingTimerRef.current);
      if (smsTimerRef.current) window.clearTimeout(smsTimerRef.current);
    };
  }, []);

  // Initial USSD dial with realistic network delay (1.8s for *889#, 1.1s for others)
  useEffect(() => {
    const normalized = code.trim();
    const matched = ussdMenus.find(
      (m) =>
        m.code.trim() === normalized &&
        (m.simScope === 'both' || m.simScope === simSlot)
    );
    const delayMs = normalized === '*889#' ? 1800 : 1100;

    pendingTimerRef.current = window.setTimeout(() => {
      if (matched) {
        setMenu(matched);
        setStack([{ nodeId: matched.rootNodeId }]);
        setPhase('active');
      } else {
        setMenu(null);
        setPhase('unknown');
      }
    }, delayMs);

    return () => {
      if (pendingTimerRef.current) window.clearTimeout(pendingTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, simSlot]);

  const currentFrame = stack[stack.length - 1];
  const currentNode: UssdNode | undefined =
    menu && currentFrame ? menu.nodes[currentFrame.nodeId] : undefined;

  const hasInteractiveInput =
    phase === 'active' &&
    currentNode !== undefined &&
    currentNode.inputMode !== 'none' &&
    !currentFrame?.overrideMessage;

  useEffect(() => {
    if (hasInteractiveInput) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(id);
    }
  }, [hasInteractiveInput, currentFrame?.nodeId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const renderText = (raw: string) =>
    renderTemplate(raw, {
      sim: activeSim,
      otherSim,
      bank: bankProfile,
      input: currentFrame?.lastInput,
      amount: currentFrame?.lastAmount,
      extraVars: sessionVars,
    });

  /** Show realistic "USSD code running..." bottom card between steps */
  const transitionWithDelay = (delayMs: number, applyNext: () => void) => {
    if (pendingTimerRef.current) window.clearTimeout(pendingTimerRef.current);
    setPhase('loading');
    pendingTimerRef.current = window.setTimeout(() => {
      applyNext();
      setPhase('active');
    }, delayMs);
  };

  const scheduleFakeSms = (totalStr: string, recipName: string) => {
    if (smsTimerRef.current) window.clearTimeout(smsTimerRef.current);
    smsTimerRef.current = window.setTimeout(() => {
      setSmsToast({
        title: 'CBE · now',
        body: `Dear Yared Alemu Tadesse You have transferred ETB ${totalStr} to ${recipName} (offline simulation).`,
      });
    }, 1200);
  };

  const handleSelectOption = (key: string) => {
    if (!menu || !currentNode || !currentNode.options) return;
    const opt = currentNode.options.find((o) => o.key === key);
    if (!opt) {
      setErrorMsg(`Invalid choice "${key}".`);
      return;
    }
    setErrorMsg(null);
    setReply('');

    let amount: number | undefined;
    if (opt.action) {
      const res = onApplyAction(simSlot, opt.action, key);
      if (!res.ok) {
        setErrorMsg(res.error ?? 'Action could not be completed.');
        return;
      }
      amount = res.amount;
    }

    // If user picked a saved beneficiary, keep custom receiver name from Settings if configured
    if (currentNode.id === 'beneficiary' && opt.nextNodeId === 'cbe-transfer-amt') {
      const digits = opt.label.replace(/\D/g, '');
      const last4 = digits.slice(-4) || '4551';
      const fallbackName = opt.label.replace(/\s*\(.*\)\s*$/, '').trim() || 'Hanna Girma';
      setSessionVars((prev) => ({
        ...prev,
        recipientName: bankProfile.receiverName?.trim() || fallbackName,
        recipientLast4: last4,
      }));
    }

    const delay = menu.code === '*889#' ? 820 : 650;
    transitionWithDelay(delay, () => {
      if (opt.nextNodeId && menu.nodes[opt.nextNodeId]) {
        setStack((prev) => [
          ...prev,
          {
            nodeId: opt.nextNodeId!,
            lastInput: key,
            lastAmount: amount,
            overrideMessage: opt.response,
          },
        ]);
      } else if (opt.response) {
        setStack((prev) => [
          ...prev,
          {
            nodeId: currentNode.id,
            lastInput: key,
            lastAmount: amount,
            overrideMessage: opt.response,
          },
        ]);
      }
    });
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!menu || !currentNode) return;
    const value = reply.trim();
    if (!value) {
      setErrorMsg('Enter a value.');
      return;
    }

    if (currentNode.inputMode === 'menu') {
      handleSelectOption(value);
      return;
    }

    if (currentNode.inputMode === 'text') {
      // Capture multi-step *889# CBE transfer fields cleanly
      if (currentNode.id === 'pin-login') {
        if (value.length < 4) {
          setErrorMsg('Enter any 4-digit demo PIN.');
          return;
        }
        setErrorMsg(null);
        setReply('');
        transitionWithDelay(1000, () => {
          setStack((prev) => [
            ...prev,
            { nodeId: currentNode.nextNodeId!, lastInput: '****' },
          ]);
        });
        return;
      }

      if (currentNode.id === 'cbe-transfer-acct') {
        const digits = value.replace(/\D/g, '');
        const last4 = digits.length >= 4 ? digits.slice(-4) : '8421';
        const pickIndex =
          digits.split('').reduce((acc, ch) => acc + Number(ch), 0) %
          FICTIONAL_RECIPIENTS.length;
        const recipientName =
          bankProfile.receiverName?.trim() || FICTIONAL_RECIPIENTS[pickIndex];
        setSessionVars((prev) => ({
          ...prev,
          recipientName,
          recipientLast4: last4,
        }));
        setErrorMsg(null);
        setReply('');
        transitionWithDelay(950, () => {
          setStack((prev) => [
            ...prev,
            { nodeId: currentNode.nextNodeId!, lastInput: value },
          ]);
        });
        return;
      }

      if (currentNode.id === 'cbe-transfer-amt') {
        const parsed = Number(value.replace(/[^\d.]/g, ''));
        if (!Number.isFinite(parsed) || parsed <= 0) {
          setErrorMsg('Enter a valid amount greater than 0.');
          return;
        }
        if (bankProfile.balance < parsed) {
          setErrorMsg(
            `Insufficient bank balance (${bankProfile.balance.toFixed(2)} ${bankProfile.currency}).`
          );
          return;
        }
        const totalWithFee = (parsed + 0.61).toFixed(2);
        setSessionVars((prev) => ({
          ...prev,
          amountRaw: value,
          total: totalWithFee,
        }));
        setErrorMsg(null);
        setReply('');
        transitionWithDelay(820, () => {
          setStack((prev) => [
            ...prev,
            { nodeId: currentNode.nextNodeId!, lastInput: value, lastAmount: parsed },
          ]);
        });
        return;
      }

      if (currentNode.id === 'cbe-transfer-reason') {
        setSessionVars((prev) => ({ ...prev, remark: value }));
        setErrorMsg(null);
        setReply('');
        transitionWithDelay(820, () => {
          setStack((prev) => [
            ...prev,
            { nodeId: currentNode.nextNodeId!, lastInput: value },
          ]);
        });
        return;
      }

      if (currentNode.id === 'cbe-transfer-pin') {
        if (value.length < 4) {
          setErrorMsg('Enter any 4-digit demo PIN.');
          return;
        }
        const amountToDeduct = sessionVars.amountRaw;
        const res = currentNode.action
          ? onApplyAction(simSlot, currentNode.action, amountToDeduct)
          : { ok: true, amount: Number(amountToDeduct) };
        if (!res.ok) {
          setErrorMsg(res.error ?? 'Insufficient balance.');
          return;
        }
        const newRef = generateFakeRef();
        const totalStr = sessionVars.total;
        const recipName = sessionVars.recipientName;
        setSessionVars((prev) => ({ ...prev, refCode: newRef }));
        setErrorMsg(null);
        setReply('');
        transitionWithDelay(1150, () => {
          setStack((prev) => [
            ...prev,
            { nodeId: currentNode.nextNodeId!, lastInput: value, lastAmount: res.amount },
          ]);
          scheduleFakeSms(totalStr, recipName);
        });
        return;
      }

      setErrorMsg(null);
      let amount: number | undefined;
      if (currentNode.action) {
        const res = onApplyAction(simSlot, currentNode.action, value);
        if (!res.ok) {
          setErrorMsg(res.error ?? 'Invalid input.');
          return;
        }
        amount = res.amount;
      }
      setReply('');
      const delay = menu.code === '*889#' ? 850 : 650;
      transitionWithDelay(delay, () => {
        if (currentNode.nextNodeId && menu.nodes[currentNode.nextNodeId]) {
          setStack((prev) => [
            ...prev,
            { nodeId: currentNode.nextNodeId!, lastInput: value, lastAmount: amount },
          ]);
        }
      });
    }
  };

  // Loading state: exact bottom-anchored card with two rotating white dots
  if (phase === 'loading') {
    return (
      <div
        className="fixed inset-0 z-50 bg-black/75 flex items-end justify-center px-3 pb-7"
        role="dialog"
        aria-modal="true"
        aria-label="USSD code running"
      >
        <div className="w-full max-w-[356px] rounded-[26px] bg-[#1f1f22] px-6 py-7 flex items-center gap-6 animate-ussd-enter">
          <TwoDotLoader />
          <span className="text-[18px] font-normal text-[#f2f2f7] tracking-[-0.01em]">
            USSD code running...
          </span>
        </div>
      </div>
    );
  }

  const messageText =
    phase === 'unknown'
      ? `Connection problem or invalid MMI code.\n\nNo offline menu is set for "${code}".`
      : currentNode
      ? renderText(currentFrame?.overrideMessage ?? currentNode.message).trim()
      : '';

  // Active / Result Dialog: exact plain-line dark card with blue underline & Cancel | Send
  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center px-4"
      role="dialog"
      aria-modal="true"
      aria-label="USSD response dialog"
    >
      {/* Simulated offline CBE SMS notification banner (drops in after transfer completion) */}
      {smsToast && (
        <button
          type="button"
          onClick={() => setSmsToast(null)}
          className="fixed top-4 inset-x-4 max-w-[360px] mx-auto z-[60] rounded-[22px] bg-[#242428]/95 backdrop-blur-md border border-white/10 px-4 py-3 text-left shadow-2xl flex items-start gap-3 animate-ussd-enter cursor-pointer"
        >
          <div className="w-9 h-9 rounded-full bg-[#8e5ea2] text-white text-sm font-semibold flex items-center justify-center shrink-0">
            C
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-semibold text-white leading-tight">
              {smsToast.title}
            </p>
            <p className="text-[12.5px] text-zinc-300 leading-snug mt-0.5 line-clamp-2">
              {smsToast.body}
            </p>
          </div>
        </button>
      )}

      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[356px] rounded-[26px] bg-[#1f1f22] overflow-hidden animate-ussd-enter shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)]"
      >
        <div
          key={`${currentFrame?.nodeId ?? 'unknown'}-${currentFrame?.lastInput ?? ''}`}
          className="px-5 pt-6 pb-3 max-h-[60vh] overflow-y-auto dialer-scroll animate-ussd-page"
        >
          {/* Optional prompt text */}
          {messageText && (
            <p className="text-[17px] leading-[1.45] text-[#f2f2f7] whitespace-pre-line font-normal mb-1">
              {messageText}
            </p>
          )}

          {/* Plain unboxed numbered menu lines matching native TECNO HiOS USSD popup — also tappable! */}
          {hasInteractiveInput &&
            currentNode?.inputMode === 'menu' &&
            currentNode.options &&
            currentNode.options.length > 0 && (
              <div className="flex flex-col">
                {currentNode.options.map((opt) => (
                  <RippleButton
                    key={opt.key}
                    type="button"
                    rippleColor="rgba(77, 163, 255, 0.16)"
                    onClick={() => handleSelectOption(opt.key)}
                    className="w-full text-left text-[17.5px] leading-[1.42] text-[#f2f2f7] hover:bg-white/[0.06] rounded px-1.5 -mx-1.5 transition-colors cursor-pointer font-normal"
                  >
                    {opt.key}:{renderText(opt.label)}
                  </RippleButton>
                ))}
              </div>
            )}

          {/* Blue-underlined Android reply input */}
          {hasInteractiveInput && (
            <div className="mt-4">
              <input
                ref={inputRef}
                type="text"
                value={reply}
                onChange={(e) => {
                  setReply(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder={
                  currentNode?.inputMode === 'text'
                    ? currentNode.inputPlaceholder ?? ''
                    : ''
                }
                aria-label="USSD reply"
                className="w-full bg-transparent border-b-2 border-[#4da3ff] py-1 text-[17px] text-white caret-[#4da3ff] placeholder:text-zinc-500 focus:outline-none"
              />
            </div>
          )}

          {errorMsg && (
            <p className="mt-2 text-xs text-[#f05252]" role="alert">
              {errorMsg}
            </p>
          )}
        </div>

        {/* Equal-width centered blue Cancel | Send footer */}
        {hasInteractiveInput ? (
          <div className="px-2 pb-3 pt-2 grid grid-cols-[1fr_1px_1fr] items-center">
            <RippleButton
              type="button"
              rippleColor="rgba(77, 163, 255, 0.2)"
              onClick={onClose}
              className="h-11 text-[16.5px] font-medium text-[#4da3ff] hover:bg-white/[0.05] rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </RippleButton>
            <div className="h-5 bg-white/15" aria-hidden="true" />
            <RippleButton
              type="submit"
              rippleColor="rgba(77, 163, 255, 0.2)"
              className="h-11 text-[16.5px] font-medium text-[#4da3ff] hover:bg-white/[0.05] rounded-xl transition-colors cursor-pointer"
            >
              Send
            </RippleButton>
          </div>
        ) : phase === 'unknown' ? (
          <div className="px-2 pb-3 pt-2 grid grid-cols-[1fr_1px_1fr] items-center">
            <RippleButton
              type="button"
              rippleColor="rgba(77, 163, 255, 0.2)"
              onClick={onClose}
              className="h-11 text-[16.5px] font-medium text-[#4da3ff] hover:bg-white/[0.05] rounded-xl transition-colors cursor-pointer"
            >
              OK
            </RippleButton>
            <div className="h-5 bg-white/15" aria-hidden="true" />
            <RippleButton
              type="button"
              rippleColor="rgba(77, 163, 255, 0.2)"
              onClick={() => {
                onClose();
                onCreateMenuForCode(code.trim());
              }}
              className="h-11 text-[16px] font-medium text-[#4da3ff] hover:bg-white/[0.05] rounded-xl transition-colors cursor-pointer"
            >
              Create Menu
            </RippleButton>
          </div>
        ) : (
          <div className="px-4 pb-3 pt-2 flex justify-center">
            <RippleButton
              type="button"
              rippleColor="rgba(77, 163, 255, 0.2)"
              onClick={onClose}
              className="w-full h-11 text-[16.5px] font-medium text-[#4da3ff] hover:bg-white/[0.05] rounded-xl transition-colors cursor-pointer"
            >
              OK
            </RippleButton>
          </div>
        )}
      </form>
    </div>
  );
};
