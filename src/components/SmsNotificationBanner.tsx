import React, { useEffect, useRef, useState } from 'react';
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

/** Dark person silhouette avatar with blue Google Messages corner badge */
const MessagesContactAvatar: React.FC = () => (
  <div className="relative w-[42px] h-[42px] shrink-0 select-none" aria-hidden="true">
    <div className="w-[42px] h-[42px] rounded-full bg-[#b46bff] flex items-center justify-center overflow-hidden">
      <svg viewBox="0 0 40 40" className="w-[34px] h-[34px] text-[#1a1a1d]" fill="currentColor">
        <circle cx="20" cy="14.5" r="6.8" />
        <path d="M7.5 34.5c0-6.2 5.6-10.2 12.5-10.2s12.5 4 12.5 10.2v1H7.5v-1Z" />
      </svg>
    </div>
    {/* Tiny blue Messages badge at bottom-right */}
    <span className="absolute -right-[2px] -bottom-[2px] w-[17px] h-[17px] rounded-full bg-[#3f9bff] ring-2 ring-[#1c1c1f] flex items-center justify-center">
      <svg viewBox="0 0 16 16" className="w-[10px] h-[10px] text-[#102840]" fill="currentColor">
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
      className={`absolute inset-x-2.5 top-[max(env(safe-area-inset-top),0.75rem)] lg:top-3 z-[70] rounded-[22px] bg-[#1c1c1f]/[0.97] backdrop-blur-md border border-white/[0.06] shadow-[0_14px_38px_rgba(0,0,0,0.75)] px-3.5 pt-3 pb-2 text-left select-none ${
        closing ? 'animate-sms-banner-out' : 'animate-sms-banner-in'
      }`}
    >
      <div className="flex items-start gap-3">
        <MessagesContactAvatar />

        <div className="min-w-0 flex-1 pt-[1px]">
          <div className="flex items-center gap-1.5 leading-tight">
            <span className="text-[14px] font-semibold text-white tracking-[-0.01em]">
              {notification.sender}
            </span>
            <span className="text-[11.5px] text-[#9e9ea6] font-normal">
              · now
            </span>
            <NotificationBellIcon className="w-[11px] h-[11px] text-[#b4b4bc] shrink-0" />
          </div>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="w-full text-left mt-1 cursor-pointer focus:outline-none"
          >
            <p
              className={`text-[13.5px] text-[#e4e4e7] leading-[1.35] font-normal ${
                expanded ? '' : 'truncate'
              }`}
            >
              {notification.body}
            </p>
          </button>

          <div className="flex items-center justify-between mt-2.5 pr-0.5">
            <RippleButton
              type="button"
              rippleColor="rgba(94, 165, 255, 0.2)"
              onClick={triggerDismiss}
              className="px-2 py-1 -ml-2 rounded-lg text-[13px] font-medium text-[#5ea5ff] hover:bg-white/[0.05] active:opacity-80 transition-colors cursor-pointer"
            >
              Mark as read
            </RippleButton>

            <RippleButton
              type="button"
              rippleColor="rgba(255, 255, 255, 0.16)"
              onClick={triggerDismiss}
              className="w-8 h-8 -mr-1 rounded-full flex items-center justify-center text-[#d4d4d8] hover:bg-white/[0.06] active:scale-90 transition-all cursor-pointer"
              aria-label="Minimize notification"
              title="Dismiss"
            >
              <BubbleMinimizeIcon className="w-[19px] h-[19px]" />
            </RippleButton>
          </div>
        </div>
      </div>
    </div>
  );
};
