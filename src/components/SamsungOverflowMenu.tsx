import React, { useEffect, useRef } from 'react';
import { MoreVertical } from 'lucide-react';
import { RippleButton } from './RippleButton';

interface SamsungOverflowMenuProps {
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  onOpenSettings: () => void;
  onOpenStudio: () => void;
  onAddContact?: () => void;
}

/** Samsung One UI dark rounded vertical 3-dot overflow popup menu */
export const SamsungOverflowMenu: React.FC<SamsungOverflowMenuProps> = ({
  open,
  onToggle,
  onClose,
  onOpenSettings,
  onOpenStudio,
  onAddContact,
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('pointerdown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('pointerdown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open, onClose]);

  return (
    <div ref={wrapRef} className="relative">
      <RippleButton
        type="button"
        onClick={onToggle}
        className="w-9 h-9 rounded-full flex items-center justify-center text-white hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
        aria-label="More options"
        aria-expanded={open}
      >
        <MoreVertical className="w-[21px] h-[21px] stroke-[2]" />
      </RippleButton>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-11 z-50 min-w-[186px] rounded-[20px] bg-[#222226] border border-white/[0.08] shadow-[0_14px_38px_rgba(0,0,0,0.75)] py-1.5 overflow-hidden animate-ussd-enter"
        >
          {onAddContact && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onClose();
                onAddContact();
              }}
              className="w-full px-5 py-3 text-left text-[15px] text-white hover:bg-white/[0.06] cursor-pointer"
            >
              Add contact
            </button>
          )}
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onClose();
              onOpenStudio();
            }}
            className="w-full px-5 py-3 text-left text-[15px] text-white hover:bg-white/[0.06] cursor-pointer"
          >
            USSD Menus Studio
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onClose();
              onOpenSettings();
            }}
            className="w-full px-5 py-3 text-left text-[15px] text-white hover:bg-white/[0.06] cursor-pointer"
          >
            Settings
          </button>
        </div>
      )}
    </div>
  );
};
