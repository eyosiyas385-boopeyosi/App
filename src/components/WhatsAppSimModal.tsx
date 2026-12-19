import React from 'react';
import { WhatsAppIcon } from './HiOsIcons';

interface WhatsAppSimModalProps {
  target: string;
  contactName?: string;
  onClose: () => void;
}

export const WhatsAppSimModal: React.FC<WhatsAppSimModalProps> = ({
  target,
  contactName,
  onClose,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="WhatsApp offline shortcut simulation"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[330px] rounded-[24px] bg-[#1a1a1f] border border-white/[0.1] p-5 space-y-4 animate-ussd-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-[#20d15d] text-white flex items-center justify-center shrink-0">
            <WhatsAppIcon className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-white">WhatsApp Shortcut</h2>
            <p className="text-xs text-[#8e8e93]">Offline simulation only</p>
          </div>
        </div>

        <p className="text-sm text-zinc-200 leading-relaxed">
          Ready to open chat with{' '}
          <span className="font-semibold text-white">
            {contactName || target}
          </span>
          {contactName ? (
            <span className="font-mono text-xs text-[#8e8e93]"> ({target})</span>
          ) : null}
          . No external app or internet connection is accessed in offline mode.
        </p>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-5 rounded-full bg-[#20d15d] hover:bg-[#2ce06a] text-white text-xs font-semibold cursor-pointer"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};
