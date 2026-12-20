import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { RippleButton } from './RippleButton';

export interface SmsNotificationData {
  id: string;
  sender: string;
  body: string;
}

interface SmsNotificationBannerProps {
  notification: SmsNotificationData;
  onDismiss: () => void;
}

/** Tiny solid notification bell icon matching Android heads-up banner */
const NotificationBellIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 16 16"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M8 1.5a.9.9 0 0 0-.9.9v.38A4.2 4.2 0 0 0 3.8 6.9v2.73l-.92 1.15a.6.6 0 0 0 .47.97h9.3a.6.6 0 0 0 .47-.97l-.92-1.15V6.9a4.2 4.2 0 0 0-3.3-4.12V2.4A.9.9 0 0 0 8 1.5Zm-1.45 11.2a1.45 1.45 0 0 0 2.9 0h-2.9Z" />
  </svg>
);

/** Purple contact silhouette avatar with blue Google Messages corner badge */
const MessagesContactAvatar: React.FC = () => (
  <div className="relative w-[46px] h-[46px] shrink-0 select-none mt-[1px]" aria-hidden="true">
    <div className="w-[46px] h-[46px] rounded-full bg-[#b067fc] flex items-center justify-center overflow-hidden">
      <svg viewBox="0 0 40 40" className="w-[38px] h-[38px] text-[#1a1a1d]" fill="currentColor">
        <circle cx="20" cy="14.5" r="6.8" />
        <path d="M7.5 34.5c0-6.2 5.6-10.2 12.5-10.2s12.5 4 12.5 10.2v1H7.5v-1Z" />
      </svg>
    </div>
    {/* Tiny blue Messages badge at bottom-right */}
    <span className="absolute -right-[2px] -bottom-[2px] w-[18px] h-[18px] rounded-full bg-[#4f96f9] ring-2 ring-[#1c1c1e] flex items-center justify-center">
      <svg viewBox="0 0 16 16" className="w-[10px] h-[10px] text-[#132945]" fill="currentColor">
        <path d="M2.2 4.4A2.2 2.2 0 0 1 4.4 2.2h7.2a2.2 2.2 0 0 1 2.2 2.2v5a2.2 2.2 0 0 1-2.2 2.2H6.4L3.2 14a.5.5 0 0 1-.8-.4v-2.1a2.2 2.2 0 0 1-.2-.9V4.4Z" />
      </svg>
    </span>
  </div>
);

/** Minimize-to-bubble icon matching the bottom-right icon inside the screenshot banner */
const BubbleMinimizeIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <rect x="3" y="5" width="18" height="14" rx="2.6" />
    <path d="M8 9l4 4" />
    <path d="M8 13h4V9" />
    <circle cx="17.5" cy="15.5" r="2.2" fill="currentColor" stroke="none" />
  </svg>
);

export const SmsNotificationBanner: React.FC<SmsNotificationBannerProps> = ({
  notification,
  onDismiss,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [closing, setClosing] = useState(false);
  const [dragY, setDragY] = useState(0);
  const startYRef = useRef<number | null>(null);
  const autoTimerRef = useRef<number | null>(null);

  const triggerDismiss = () => {
    if (closing) return;
    setClosing(true);
    if (autoTimerRef.current) window.clearTimeout(autoTimerRef.current);
    window.setTimeout(onDismiss, 220);
  };

  // Auto-dismiss after ~6.2s unless expanded (real Android heads-up duration)
  useEffect(() => {
    if (expanded || closing) return;
    autoTimerRef.current = window.setTimeout(() => {
      setClosing(true);
      window.setTimeout(onDismiss, 220);
    }, 6200);
    return () => {
      if (autoTimerRef.current) window.clearTimeout(autoTimerRef.current);
    };
  }, [notification.id, expanded, closing, onDismiss]);

  const handleTouchStart = (e: React.TouchEvent) => {
    startYRef.current = e.touches[0]?.clientY ?? null;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (startYRef.current === null) return;
    const y = e.touches[0]?.clientY ?? startYRef.current;
    const delta = y - startYRef.current;
    if (delta < 0) setDragY(delta);
  };

  const handleTouchEnd = () => {
    if (dragY < -36) {
      triggerDismiss();
    } else {
      setDragY(0);
    }
    startYRef.current = null;
  };

  return (
    <div
      role="status"
      aria-live="polite"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{
        transform: dragY < 0 ? `translateY(${dragY}px)` : undefined,
      }}
      className={`absolute inset-x-[10px] top-[max(env(safe-area-inset-top),1.65rem)] lg:top-6 z-[70] rounded-[24px] bg-[#1c1c1e]/[0.96] backdrop-blur-md border border-white/[0.06] shadow-[0_14px_38px_rgba(0,0,0,0.72)] px-4 pt-3.5 pb-2.5 text-left select-none ${
        closing ? 'animate-sms-banner-out' : 'animate-sms-banner-in'
      }`}
    >
      <div className="flex items-start gap-3.5">
        <MessagesContactAvatar />

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 leading-none">
                <span className="text-[15px] font-semibold text-white tracking-[-0.01em]">
                  {notification.sender}
                </span>
                <span className="text-[12.5px] text-[#9b9ba3] font-normal">
                  · now
                </span>
                <NotificationBellIcon className="w-[11px] h-[11px] text-[#b5b5bd] shrink-0" />
              </div>

              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="w-full text-left mt-[7px] cursor-pointer focus:outline-none"
              >
                <p
                  className={`text-[15px] text-[#d6d6dc] leading-[1.32] font-normal ${
                    expanded ? '' : 'truncate'
                  }`}
                >
                  {notification.body}
                </p>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-label={expanded ? 'Collapse message' : 'Expand message'}
              className="w-7 h-7 -mr-1.5 mt-1 rounded-full flex items-center justify-center text-[#d4d4dc] hover:bg-white/[0.06] shrink-0 cursor-pointer transition-transform"
            >
              <ChevronDown
                className={`w-[18px] h-[18px] stroke-[2] transition-transform duration-200 ${
                  expanded ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between mt-[16px]">
            <RippleButton
              type="button"
              rippleColor="rgba(74, 158, 255, 0.2)"
              onClick={triggerDismiss}
              className="px-2 py-1 -ml-2 rounded-lg text-[14.5px] font-medium text-[#4a9eff] hover:bg-white/[0.05] active:opacity-80 transition-colors cursor-pointer"
            >
              Mark as read
            </RippleButton>

            <RippleButton
              type="button"
              rippleColor="rgba(255, 255, 255, 0.16)"
              onClick={triggerDismiss}
              className="w-8 h-8 -mr-1 rounded-full flex items-center justify-center text-[#e4e4e7] hover:bg-white/[0.06] active:scale-90 transition-all cursor-pointer"
              aria-label="Minimize notification"
              title="Dismiss"
            >
              <BubbleMinimizeIcon className="w-[21px] h-[21px]" />
            </RippleButton>
          </div>
        </div>
      </div>
    </div>
  );
};
