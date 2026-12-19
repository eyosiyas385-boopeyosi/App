import React from 'react';

/** Outlined hexagon Settings nut icon matching TECNO HiOS top bar */
export const HiOsSettingsIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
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
    <polygon points="12 2.7 20 7.3 20 16.7 12 21.3 4 16.7 4 7.3 12 2.7" />
    <circle cx="12" cy="12" r="2.7" />
  </svg>
);

/** Small outlined voicemail reel icon under digit 1 in TECNO HiOS keypad */
export const VoicemailTapeIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-2.5' }) => (
  <svg
    viewBox="0 0 20 10"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    className={className}
    aria-hidden="true"
  >
    <circle cx="4.5" cy="5" r="2.6" />
    <circle cx="15.5" cy="5" r="2.6" />
    <line x1="4.5" y1="7.6" x2="15.5" y2="7.6" />
  </svg>
);

/** Small outlined SIM slot icon with digit inside (1 or 2) matching TECNO HiOS Recents */
export const SimBadgeIcon: React.FC<{ slot: 1 | 2; className?: string }> = ({
  slot,
  className = 'w-[12px] h-[14px]',
}) => (
  <svg viewBox="0 0 12 15" fill="none" className={className} aria-hidden="true">
    <path
      d="M4.2 1H10C10.55 1 11 1.45 11 2V13C11 13.55 10.55 14 10 14H2C1.45 14 1 13.55 1 13V4.2L4.2 1Z"
      stroke="currentColor"
      strokeWidth="1.15"
      strokeLinejoin="round"
    />
    <text
      x="6"
      y="10.8"
      textAnchor="middle"
      fill="currentColor"
      fontSize="7.4"
      fontWeight="700"
      fontFamily="Plus Jakarta Sans, sans-serif"
    >
      {slot}
    </text>
  </svg>
);

/** Tiny outlined HD voice indicator matching TECNO HiOS call log */
export const HdBadgeIcon: React.FC<{ className?: string }> = ({ className = 'w-[18px] h-[13px]' }) => (
  <svg viewBox="0 0 20 14" fill="none" className={className} aria-hidden="true">
    <rect
      x="0.8"
      y="1.2"
      width="18.4"
      height="11.6"
      rx="2"
      stroke="currentColor"
      strokeWidth="1.15"
    />
    <text
      x="10"
      y="9.7"
      textAnchor="middle"
      fill="currentColor"
      fontSize="7.2"
      fontWeight="700"
      fontFamily="Plus Jakarta Sans, sans-serif"
    >
      HD
    </text>
  </svg>
);

/** Handset with superscript 1 or 2 used inside the split HiOS green call pill */
export const SimCallHandset: React.FC<{ slot: 1 | 2; className?: string }> = ({
  slot,
  className = 'w-6 h-6',
}) => (
  <svg viewBox="0 0 26 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M7.2 4.2C7.6 3.8 8.3 3.9 8.6 4.4L10.6 7.8C10.9 8.3 10.8 8.9 10.3 9.3L8.8 10.4C9.5 12.1 10.9 13.5 12.6 14.2L13.7 12.7C14.1 12.2 14.7 12.1 15.2 12.4L18.6 14.4C19.1 14.7 19.2 15.4 18.8 15.8L17.4 17.5C16.6 18.4 15.3 18.7 14.1 18.3C9.6 16.9 6.1 13.4 4.7 8.9C4.3 7.7 4.6 6.4 5.5 5.6L7.2 4.2Z"
      fill="currentColor"
    />
    <text
      x="18.6"
      y="9.5"
      textAnchor="middle"
      fill="currentColor"
      fontSize="8.8"
      fontWeight="700"
      fontFamily="Plus Jakarta Sans, sans-serif"
    >
      {slot}
    </text>
  </svg>
);

/** Classic WhatsApp speech bubble + handset glyph */
export const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12.04 3C7.07 3 3.04 7.01 3.04 11.95C3.04 13.55 3.46 15.05 4.2 16.36L3 20.8L7.58 19.61C8.84 20.3 10.39 20.69 12.04 20.69C17.01 20.69 21.04 16.68 21.04 11.74C21.04 6.8 17.01 3 12.04 3Z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M9.6 8.3C9.38 7.82 9.15 7.81 8.94 7.8H8.38C8.18 7.8 7.86 7.87 7.59 8.17C7.32 8.46 6.56 9.18 6.56 10.63C6.56 12.09 7.62 13.49 7.77 13.69C7.92 13.89 9.81 16.95 12.82 18.14C15.31 19.12 15.82 18.92 16.36 18.87C16.9 18.82 18.1 18.16 18.35 17.47C18.6 16.78 18.6 16.19 18.52 16.07C18.45 15.95 18.25 15.87 17.95 15.72C17.65 15.57 16.19 14.85 15.92 14.75C15.65 14.65 15.45 14.6 15.25 14.9C15.05 15.2 14.48 15.87 14.31 16.07C14.14 16.27 13.97 16.29 13.67 16.14C13.37 15.99 12.41 15.68 11.27 14.67C10.38 13.88 9.78 12.91 9.61 12.61C9.44 12.31 9.59 12.15 9.74 12C9.88 11.86 10.04 11.65 10.19 11.48C10.34 11.31 10.39 11.19 10.49 10.99C10.59 10.79 10.54 10.62 10.46 10.47C10.39 10.32 9.81 8.85 9.6 8.3Z"
      fill="currentColor"
      transform="scale(0.82) translate(2.6 2.2)"
    />
  </svg>
);

/** 9-dot / 10-dot dialpad toggle icon matching TECNO HiOS open & collapsed states */
export const KeypadDotsIcon: React.FC<{
  className?: string;
  showTail?: boolean;
}> = ({ className = 'w-6 h-6', showTail = false }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <circle cx="6.5" cy={showTail ? '5.2' : '6.5'} r="1.8" className="transition-all duration-200" />
    <circle cx="12" cy={showTail ? '5.2' : '6.5'} r="1.8" className="transition-all duration-200" />
    <circle cx="17.5" cy={showTail ? '5.2' : '6.5'} r="1.8" className="transition-all duration-200" />
    <circle cx="6.5" cy={showTail ? '10.6' : '12'} r="1.8" className="transition-all duration-200" />
    <circle cx="12" cy={showTail ? '10.6' : '12'} r="1.8" className="transition-all duration-200" />
    <circle cx="17.5" cy={showTail ? '10.6' : '12'} r="1.8" className="transition-all duration-200" />
    <circle cx="6.5" cy={showTail ? '16' : '17.5'} r="1.8" className="transition-all duration-200" />
    <circle cx="12" cy={showTail ? '16' : '17.5'} r="1.8" className="transition-all duration-200" />
    <circle cx="17.5" cy={showTail ? '16' : '17.5'} r="1.8" className="transition-all duration-200" />
    <circle
      cx="12"
      cy="20.6"
      r="1.55"
      className="transition-all duration-200 origin-[12px_20.6px]"
      style={{
        opacity: showTail ? 1 : 0,
        transform: showTail ? 'scale(1)' : 'scale(0.2)',
      }}
    />
  </svg>
);

/** Solid filled clock icon matching active TECNO HiOS Recents bottom tab */
export const FilledClockIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2.5C6.753 2.5 2.5 6.753 2.5 12C2.5 17.247 6.753 21.5 12 21.5C17.247 21.5 21.5 17.247 21.5 12C21.5 6.753 17.247 2.5 12 2.5ZM12.8 7.25C12.8 6.808 12.442 6.45 12 6.45C11.558 6.45 11.2 6.808 11.2 7.25V12.25C11.2 12.48 11.298 12.699 11.47 12.851L14.77 15.751C15.102 16.042 15.608 16.01 15.899 15.678C16.191 15.346 16.158 14.84 15.826 14.549L12.8 11.889V7.25Z"
    />
  </svg>
);

/** Solid filled contact person silhouette matching TECNO HiOS Contacts bottom tab */
export const FilledPersonIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <circle cx="12" cy="8.1" r="4.1" />
    <path d="M4.5 19.6C4.5 16.1 7.86 13.7 12 13.7C16.14 13.7 19.5 16.1 19.5 19.6C19.5 20.1 19.1 20.5 18.6 20.5H5.4C4.9 20.5 4.5 20.1 4.5 19.6Z" />
  </svg>
);

/** Outgoing / Incoming / Missed call direction glyph matching TECNO HiOS */
export const CallDirectionIcon: React.FC<{
  direction: 'outgoing' | 'incoming' | 'missed' | 'ussd';
  className?: string;
}> = ({ direction, className = 'w-[18px] h-[18px]' }) => {
  if (direction === 'missed') {
    return (
      <svg viewBox="0 0 22 22" fill="none" className={className} aria-hidden="true">
        <path
          d="M5.7 5.2C6.05 4.85 6.62 4.92 6.89 5.33L8.55 7.9C8.78 8.26 8.71 8.74 8.38 9.02L7.1 10.08C7.72 11.55 8.9 12.73 10.37 13.35L11.43 12.07C11.71 11.74 12.19 11.67 12.55 11.9L15.12 13.56C15.53 13.83 15.6 14.4 15.25 14.75L14.08 15.92C13.38 16.62 12.3 16.86 11.35 16.5C7.68 15.12 4.88 12.32 3.5 8.65C3.14 7.7 3.38 6.62 4.08 5.92L5.7 5.2Z"
          fill="#f05252"
        />
        <path
          d="M13.5 4.5L17.5 8.5M17.5 4.5L13.5 8.5"
          stroke="#f05252"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (direction === 'ussd') {
    return (
      <svg viewBox="0 0 22 22" fill="none" className={className} aria-hidden="true">
        <path
          d="M8.5 4.5L6.5 17.5M15.5 4.5L13.5 17.5M4.5 8.5H17.5M3.8 13.5H16.8"
          stroke="#20d15d"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 22 22" fill="none" className={className} aria-hidden="true">
      <path
        d="M5.7 5.2C6.05 4.85 6.62 4.92 6.89 5.33L8.55 7.9C8.78 8.26 8.71 8.74 8.38 9.02L7.1 10.08C7.72 11.55 8.9 12.73 10.37 13.35L11.43 12.07C11.71 11.74 12.19 11.67 12.55 11.9L15.12 13.56C15.53 13.83 15.6 14.4 15.25 14.75L14.08 15.92C13.38 16.62 12.3 16.86 11.35 16.5C7.68 15.12 4.88 12.32 3.5 8.65C3.14 7.7 3.38 6.62 4.08 5.92L5.7 5.2Z"
        fill="#7f8287"
      />
      {direction === 'outgoing' ? (
        <path
          d="M13 8.5L17.5 4M17.5 4H13.8M17.5 4V7.7"
          stroke="#7f8287"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d="M17.5 4L13 8.5M13 8.5H16.7M13 8.5V4.8"
          stroke="#7f8287"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};

/** Solid white filled backspace key with dark X matching TECNO HiOS keypad input row */
export const FilledBackspaceIcon: React.FC<{ className?: string }> = ({
  className = 'w-[26px] h-[20px]',
}) => (
  <svg viewBox="0 0 28 20" fill="none" className={className} aria-hidden="true">
    <path
      d="M9.2 1.5H24.2C25.75 1.5 27 2.75 27 4.3V15.7C27 17.25 25.75 18.5 24.2 18.5H9.2C8.32 18.5 7.49 18.08 6.96 17.38L1.6 10.6C1.32 10.25 1.32 9.75 1.6 9.4L6.96 2.62C7.49 1.92 8.32 1.5 9.2 1.5Z"
      fill="currentColor"
    />
    <path
      d="M13.5 6.8L19.5 13.2M19.5 6.8L13.5 13.2"
      stroke="#000000"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
  </svg>
);

/** Green/blue crescent telecom avatar shown beside balance USSD shortcuts in HiOS All Contacts search */
export const BalanceWaveIcon: React.FC<{ className?: string }> = ({
  className = 'w-10 h-10',
}) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <circle cx="20" cy="20" r="20" fill="#1b2620" />
    <path
      d="M8 22.5C13 27.5 23 28.5 32 23.5"
      stroke="#66bb2a"
      strokeWidth="4.2"
      strokeLinecap="round"
    />
    <path
      d="M9.5 16.5C15.5 12.5 24.5 12.5 30.5 16.5"
      stroke="#0073d1"
      strokeWidth="3.6"
      strokeLinecap="round"
    />
    <circle cx="20" cy="20" r="2.2" fill="#e5f7db" />
  </svg>
);

