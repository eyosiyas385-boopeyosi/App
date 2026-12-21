import React, { useEffect, useRef, useState } from 'react';
import { renderTemplate } from '../data/defaults';
import { BankProfile, SimProfile, SimSlot, UssdAction, UssdMenu, UssdNode } from '../types/dialer';
import { unlockAudio } from '../utils/dtmf';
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
  onScheduleSms: (sender: string, body: string, delayMs: number) => void;
  smsVisible?: boolean;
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

export const UssdSimulatorModal: React.FC<UssdSimulatorModalProps> = ({
  code,
  simSlot,
  simProfiles,
  bankProfile,
  ussdMenus,
  onApplyAction,
  onCreateMenuForCode,
  onScheduleSms,
  smsVisible = false,
  onClose,
}) => {
  const [phase, setPhase] = useState<'loading' | 'gap' | 'active' | 'unknown'>('loading');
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
  const [kbInset, setKbInset] = useState(0);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : false
  );
  const inputRef = useRef<HTMLInputElement>(null);
  const pendingTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  const activeSim = simProfiles[simSlot];
  const otherSim = simProfiles[simSlot === 1 ? 2 : 1];

  // Clear timers on unmount
  useEffect(() => {
    return () => {
      if (pendingTimerRef.current) window.clearTimeout(pendingTimerRef.current);
    };
  }, []);

  // Track Android soft keyboard height from native IME insets (APK) and visualViewport (browser/PWA)
  useEffect(() => {
    let nativeIme = 0;
    let viewportIme = 0;
    const sync = () => {
      const next = Math.max(nativeIme, viewportIme);
      setKbInset(next > 60 ? next : 0);
    };

    const readCssVar = () => {
      const raw = getComputedStyle(document.documentElement)
        .getPropertyValue('--ime-inset')
        .trim();
      const parsed = Number.parseFloat(raw);
      return Number.isFinite(parsed) ? parsed : 0;
    };
    nativeIme = readCssVar();

    const onAndroidIme = (e: Event) => {
      const detail = (e as CustomEvent<number>).detail;
      nativeIme = Number.isFinite(detail) ? detail : readCssVar();
      sync();
    };

    const vv = window.visualViewport;
    const onViewportChange = () => {
      if (!vv) return;
      viewportIme = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      sync();
    };

    sync();
    window.addEventListener('android-ime-inset', onAndroidIme);
    vv?.addEventListener('resize', onViewportChange);
    vv?.addEventListener('scroll', onViewportChange);
    return () => {
      window.removeEventListener('android-ime-inset', onAndroidIme);
      vv?.removeEventListener('resize', onViewportChange);
      vv?.removeEventListener('scroll', onViewportChange);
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
    const delayMs = normalized === '*889#' ? 2600 : 1900;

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
    (phase === 'active' || phase === 'gap') &&
    currentNode !== undefined &&
    currentNode.inputMode !== 'none' &&
    !currentFrame?.overrideMessage;

  useEffect(() => {
    if (phase === 'active' && hasInteractiveInput) {
      inputRef.current?.focus();
    }
  }, [phase, hasInteractiveInput, currentFrame?.nodeId]);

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

  /** Between steps on Samsung One UI, the popup briefly clears to the bare keypad (~1s) before showing the next white dialog */
  const transitionWithDelay = (delayMs: number, applyNext: () => void) => {
    if (pendingTimerRef.current) window.clearTimeout(pendingTimerRef.current);
    setPhase('gap');
    pendingTimerRef.current = window.setTimeout(() => {
      applyNext();
      setPhase('active');
    }, delayMs);
  };

  /** Schedule exact Samsung One UI Messages CBE SMS banner (3.0s after transfer completion dialog, matching video 00:55 -> 00:58) */
  const scheduleFakeSms = (params: {
    amountRaw: string;
    totalStr: string;
    recipName: string;
    recipLast4: string;
    newBalance: number;
    refCode: string;
  }) => {
    const amtNum = Number(params.amountRaw.replace(/[^\d.]/g, '')) || 0;
    const formattedAmt = amtNum.toFixed(2);
    const formattedBal = Math.max(0, params.newBalance).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    const receiptBody = `Dear Yared Alemu Tadesse You have successfully transferred ETB ${formattedAmt} from account 1********0421 to account 1********${params.recipLast4} (${params.recipName}). Service charge of ETB 0.50 and VAT(15%) of ETB 0.08 and Disaster Recovery(5%) of 0.03 with total of ETB ${params.totalStr}. Your current balance is ETB ${formattedBal}. Thanks for Banking with CBE. Ref ${params.refCode} (offline demo).`;
    onScheduleSms('CBE', receiptBody, 3000);
  };

  const handleSelectOption = (key: string) => {
    if (phase !== 'active' || !menu || !currentNode || !currentNode.options) return;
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

    const delay = menu.code === '*889#' ? 1050 : 850;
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
    if (phase !== 'active' || !menu || !currentNode) return;
    unlockAudio();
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
        transitionWithDelay(1100, () => {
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
        transitionWithDelay(1050, () => {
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
        transitionWithDelay(950, () => {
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
        transitionWithDelay(950, () => {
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
        const parsedAmt = Number(amountToDeduct.replace(/[^\d.]/g, '')) || 0;
        const res = currentNode.action
          ? onApplyAction(simSlot, currentNode.action, amountToDeduct)
          : { ok: true, amount: parsedAmt };
        if (!res.ok) {
          setErrorMsg(res.error ?? 'Insufficient balance.');
          return;
        }
        const newRef = generateFakeRef();
        const totalStr = sessionVars.total;
        const recipName = sessionVars.recipientName;
        const recipLast4 = sessionVars.recipientLast4;
        const nextBalance = Number((bankProfile.balance - parsedAmt).toFixed(2));
        setSessionVars((prev) => ({ ...prev, refCode: newRef }));
        setErrorMsg(null);
        setReply('');
        transitionWithDelay(1350, () => {
          setStack((prev) => [
            ...prev,
            { nodeId: currentNode.nextNodeId!, lastInput: value, lastAmount: res.amount },
          ]);
          scheduleFakeSms({
            amountRaw: amountToDeduct,
            totalStr,
            recipName,
            recipLast4,
            newBalance: nextBalance,
            refCode: newRef,
          });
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
      const delay = menu.code === '*889#' ? 1400 : 1200;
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

  // Loading state: exact Samsung One UI WHITE rounded centered card with thin circular spinner (initial dial only)
  if (phase === 'loading') {
    return (
      <div
        className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center px-5"
        style={kbInset > 0 ? { paddingBottom: kbInset } : undefined}
        role="dialog"
        aria-modal="true"
        aria-label="USSD code running"
      >
        <div className="w-full max-w-[356px] rounded-[24px] bg-[#f9f9fb] px-5 py-4 flex items-center gap-4 shadow-[0_18px_48px_rgba(0,0,0,0.4)] animate-ussd-enter">
          <div
            className="w-7 h-7 rounded-full border-[2.2px] border-[#3d8699]/20 border-t-[#3d8699] animate-spin shrink-0"
            aria-hidden="true"
          />
          <span className="text-[15px] font-normal text-[#222225] tracking-[-0.01em]">
            USSD code running...
          </span>
        </div>
      </div>
    );
  }

  const isGap = phase === 'gap';

  const messageText =
    phase === 'unknown'
      ? `Invalid code.\n\nNo offline menu is set for "${code}".`
      : currentNode
      ? renderText(currentFrame?.overrideMessage ?? currentNode.message).trim()
      : '';

  // Active / Gap / Result Dialog: keep the input mounted & focused during 'gap' so the Android keyboard stays open.
  // Use top/bottom on the fixed overlay (bottom % is height-relative, unlike padding-bottom %) so older Samsung WebViews
  // always keep the white dialog cleanly above the keyboard on every screen aspect ratio.
  const useMeasuredKb = !isDesktop && kbInset > 0;
  const reserveFallbackKb = !isDesktop && hasInteractiveInput && kbInset === 0;

  const dialogSlotStyle: React.CSSProperties = isDesktop
    ? {
        top: smsVisible ? '9rem' : '1rem',
        bottom: '1rem',
        alignItems: 'center',
      }
    : {
        top: smsVisible ? '8rem' : '0.75rem',
        bottom: useMeasuredKb
          ? `${kbInset + 12}px`
          : reserveFallbackKb
          ? '45.5%'
          : '1rem',
        alignItems: hasInteractiveInput ? 'flex-end' : 'center',
      };

  const bodyStyle: React.CSSProperties = isDesktop
    ? { maxHeight: '58vh' }
    : {
        maxHeight: hasInteractiveInput
          ? smsVisible
            ? '33vh'
            : '43vh'
          : '62vh',
      };

  return (
    <div
      className={`fixed inset-0 z-50 ${isGap ? 'bg-transparent' : 'bg-black/45'}`}
      role="dialog"
      aria-modal="true"
      aria-label="USSD response dialog"
    >
      <div
        className="fixed inset-x-0 flex justify-center px-3"
        style={dialogSlotStyle}
      >
        <form
          onSubmit={handleSubmit}
          className={`w-full max-w-[364px] rounded-[26px] bg-[#f9f9fb] text-[#222225] overflow-hidden shadow-[0_24px_60px_-16px_rgba(0,0,0,0.5)] ${
            isGap ? 'opacity-0 pointer-events-none' : 'opacity-100 animate-ussd-enter'
          }`}
        >
          <div
            key={`${currentFrame?.nodeId ?? 'unknown'}-${currentFrame?.lastInput ?? ''}`}
            className="px-5 pt-4 pb-1.5 overflow-y-auto dialer-scroll"
            style={bodyStyle}
          >
          {/* Prompt text */}
          {messageText && (
            <p className="text-[14px] leading-[1.3] text-[#222225] whitespace-pre-line font-normal">
              {messageText}
            </p>
          )}

          {/* Plain unboxed numbered menu lines matching Samsung One UI USSD popup — also tappable! */}
          {hasInteractiveInput &&
            currentNode?.inputMode === 'menu' &&
            currentNode.options &&
            currentNode.options.length > 0 && (
              <div className="flex flex-col">
                {currentNode.options.map((opt) => (
                  <RippleButton
                    key={opt.key}
                    type="button"
                    rippleColor="rgba(31, 138, 150, 0.14)"
                    onClick={() => handleSelectOption(opt.key)}
                    className="w-full text-left text-[14px] leading-[1.3] text-[#222225] hover:bg-black/[0.04] rounded px-1.5 -mx-1.5 py-0 transition-colors cursor-pointer font-normal"
                  >
                    {opt.key}:{renderText(opt.label)}
                  </RippleButton>
                ))}
              </div>
            )}

          {/* Teal-green underline Android reply input matching video 00:12-00:55 */}
          {hasInteractiveInput && (
            <div className="mt-1">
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
                className="w-full bg-transparent border-b-[1.5px] border-[#1f8a96] px-0.5 pt-0.5 pb-1 text-[15.5px] leading-[1.2] text-[#111114] caret-[#1f8a96] placeholder:text-zinc-400 focus:outline-none"
              />
            </div>
          )}

          {errorMsg && (
            <p className="mt-1.5 text-[12px] text-[#d93025]" role="alert">
              {errorMsg}
            </p>
          )}
        </div>

        {/* Equal-width centered slate-blue Cancel | Send footer matching video 00:12-00:55 */}
        {hasInteractiveInput ? (
          <div className="px-2.5 pb-2 pt-1 grid grid-cols-[1fr_1px_1fr] items-center">
            <RippleButton
              type="button"
              rippleColor="rgba(50, 111, 168, 0.14)"
              onClick={onClose}
              className="h-9 text-[15px] font-medium text-[#326fa8] hover:bg-black/[0.04] rounded-full transition-colors cursor-pointer"
            >
              Cancel
            </RippleButton>
            <div className="h-[16px] bg-black/[0.14]" aria-hidden="true" />
            <RippleButton
              type="submit"
              rippleColor="rgba(50, 111, 168, 0.14)"
              className="h-9 text-[15px] font-medium text-[#326fa8] hover:bg-black/[0.04] rounded-full transition-colors cursor-pointer"
            >
              Send
            </RippleButton>
          </div>
        ) : phase === 'unknown' ? (
          <div className="px-2.5 pb-2 pt-1 grid grid-cols-[1fr_1px_1fr] items-center">
            <RippleButton
              type="button"
              rippleColor="rgba(50, 111, 168, 0.14)"
              onClick={onClose}
              className="h-9 text-[15px] font-medium text-[#326fa8] hover:bg-black/[0.04] rounded-full transition-colors cursor-pointer"
            >
              OK
            </RippleButton>
            <div className="h-[16px] bg-black/[0.14]" aria-hidden="true" />
            <RippleButton
              type="button"
              rippleColor="rgba(50, 111, 168, 0.14)"
              onClick={() => {
                onClose();
                onCreateMenuForCode(code.trim());
              }}
              className="h-9 text-[14.5px] font-medium text-[#326fa8] hover:bg-black/[0.04] rounded-full transition-colors cursor-pointer"
            >
              Create Menu
            </RippleButton>
          </div>
        ) : (
          <div className="px-5 pb-2.5 pt-1 flex justify-center">
            <RippleButton
              type="button"
              rippleColor="rgba(50, 111, 168, 0.14)"
              onClick={onClose}
              className="w-full h-9 text-[15px] font-medium text-[#326fa8] hover:bg-black/[0.04] rounded-full transition-colors cursor-pointer"
            >
              OK
            </RippleButton>
          </div>
        )}
        </form>
      </div>
    </div>
  );
};
