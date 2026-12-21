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

function getCurrent24hTime(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** Tiny blue Samsung Messages app badge shown at top-left of the notification card */
const SamsungMessagesIcon: React.FC = () => (
  <span
    className="inline-flex items-center justify-center w-[16px] h-[16px] rounded-[5px] bg-[#2e8eff] shrink-0"
    aria-hidden="true"
  >
    <svg viewBox="0 0 16 16" className="w-[10px] h-[10px] text-white" fill="currentColor">
      <path d="M2.2 4.2A2.2 2.2 0 0 1 4.4 2h7.2a2.2 2.2 0 0 1 2.2 2.2v4.8a2.2 2.2 0 0 1-2.2 2.2H6.3L3.1 13.8a.5.5 0 0 1-.8-.4v-2.2a2.2 2.2 0 0 1-.1-.8V4.2Z" />
      <circle cx="5.6" cy="6.6" r=".85" fill="#2e8eff" />
      <circle cx="8" cy="6.6" r=".85" fill="#2e8eff" />
      <circle cx="10.4" cy="6.6" r=".85" fill="#2e8eff" />
    </svg>
  </span>
);

/** Soft slate-blue circular contact avatar with white person silhouette matching video 00:58-01:00 */
const SamsungContactAvatar: React.FC = () => (
  <div
    className="w-[38px] h-[38px] rounded-full bg-[#4a74a8] flex items-center justify-center overflow-hidden shrink-0"
    aria-hidden="true"
  >
    <svg viewBox="0 0 40 40" className="w-[31px] h-[31px] text-white" fill="currentColor">
      <circle cx="20" cy="14.5" r="6.4" />
      <path d="M7.5 34.5c0-6 5.6-9.8 12.5-9.8s12.5 3.8 12.5 9.8v1H7.5v-1Z" />
    </svg>
  </div>
);

export const SmsNotificationBanner: React.FC<SmsNotificationBannerProps> = ({
  notification,
  onDismiss,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [closing, setClosing] = useState(false);
  const [dragY, setDragY] = useState(0);
  const [timeStr] = useState(getCurrent24hTime);
  const startYRef = useRef<number | null>(null);
  const autoTimerRef = useRef<number | null>(null);

  const triggerDismiss = () => {
    if (closing) return;
    setClosing(true);
    if (autoTimerRef.current) window.clearTimeout(autoTimerRef.current);
    window.setTimeout(onDismiss, 220);
  };

  // Auto-dismiss after ~6.5s when collapsed (stays open while user reads expanded receipt)
  useEffect(() => {
    if (expanded || closing) return;
    autoTimerRef.current = window.setTimeout(() => {
      setClosing(true);
      window.setTimeout(onDismiss, 220);
    }, 6500);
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
      className={`absolute inset-x-2.5 top-[max(env(safe-area-inset-top),0.75rem)] lg:top-3.5 z-[70] rounded-[24px] bg-[#1e1e21]/[0.97] backdrop-blur-md border border-white/[0.07] shadow-[0_14px_38px_rgba(0,0,0,0.75)] px-4 pt-2.5 pb-2 text-left select-none ${
        closing ? 'animate-sms-banner-out' : 'animate-sms-banner-in'
      }`}
    >
      {/* Top Samsung Messages mini header row matching video 00:58 & 01:00 */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <SamsungMessagesIcon />
          <span className="text-[11.5px] text-[#d2d2da] font-normal">Messages</span>
          <span className="text-[11.5px] text-[#9898a0] tabular-nums">{timeStr}</span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-[#9898a0] transition-transform duration-200 ${
              expanded ? 'rotate-180' : ''
            }`}
          />
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-label={expanded ? 'Collapse notification' : 'Expand notification'}
          className="w-6 h-6 -mr-1 rounded-full flex items-center justify-center text-[#b4b4bc] hover:bg-white/10 cursor-pointer"
        >
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-200 ${
              expanded ? 'rotate-180' : ''
            }`}
          />
        </button>
      </div>

      {/* Contact avatar + Sender + Message Body */}
      <div className="flex items-start gap-3">
        <SamsungContactAvatar />

        <div className="min-w-0 flex-1">
          <p className="text-[14.5px] font-semibold text-white leading-tight">
            {notification.sender}
          </p>
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="w-full text-left mt-0.5 cursor-pointer focus:outline-none"
          >
            <p
              className={`text-[13px] text-[#d6d6de] leading-[1.35] font-normal break-words ${
                expanded ? '' : 'truncate'
              }`}
            >
              {notification.body}
            </p>
          </button>
        </div>
      </div>

      {/* Exact Samsung One UI 3-button action bar: Delete | Mark as read | View */}
      <div className="grid grid-cols-3 items-center mt-2.5 pt-0.5">
        <RippleButton
          type="button"
          rippleColor="rgba(92, 158, 255, 0.18)"
          onClick={triggerDismiss}
          className="h-8 rounded-full text-[13.5px] font-medium text-[#5c9eff] hover:bg-white/[0.05] cursor-pointer"
        >
          Delete
        </RippleButton>
        <RippleButton
          type="button"
          rippleColor="rgba(92, 158, 255, 0.18)"
          onClick={triggerDismiss}
          className="h-8 rounded-full text-[13.5px] font-medium text-[#5c9eff] hover:bg-white/[0.05] cursor-pointer whitespace-nowrap"
        >
          Mark as read
        </RippleButton>
        <RippleButton
          type="button"
          rippleColor="rgba(92, 158, 255, 0.18)"
          onClick={() => setExpanded((prev) => !prev)}
          className="h-8 rounded-full text-[13.5px] font-medium text-[#5c9eff] hover:bg-white/[0.05] cursor-pointer"
        >
          {expanded ? 'Close' : 'View'}
        </RippleButton>
      </div>
    </div>
  );
};
