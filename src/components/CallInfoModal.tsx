import React from 'react';
import { Trash2, UserPlus, X } from 'lucide-react';
import { Contact, RecentRecord, SimProfile, SimSlot } from '../types/dialer';
import { formatFullDateTime } from '../utils/storage';
import {
  CallDirectionIcon,
  HdBadgeIcon,
  SimBadgeIcon,
  SimCallHandset,
  WhatsAppIcon,
} from './HiOsIcons';

interface CallInfoModalProps {
  record: RecentRecord;
  contact?: Contact;
  simProfiles: Record<SimSlot, SimProfile>;
  onDial: (target: string, sim: SimSlot) => void;
  onWhatsApp: (target: string) => void;
  onSaveContact: (phone: string) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export const CallInfoModal: React.FC<CallInfoModalProps> = ({
  record,
  contact,
  simProfiles,
  onDial,
  onWhatsApp,
  onSaveContact,
  onDelete,
  onClose,
}) => {
  const title = contact?.name ?? record.label ?? record.target;
  const directionLabel =
    record.direction === 'missed'
      ? 'Missed call'
      : record.direction === 'incoming'
      ? 'Incoming call'
      : 'Outgoing call';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Call details"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[380px] rounded-t-[28px] sm:rounded-[24px] bg-[#141418] border border-white/[0.1] p-5 space-y-5 animate-ussd-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2
              className={`text-xl font-semibold tracking-tight truncate ${
                record.direction === 'missed' ? 'text-[#f05252]' : 'text-white'
              }`}
            >
              {title}
            </h2>
            <p className="text-sm font-mono text-[#8e8e93] mt-0.5 tabular-nums">
              {record.target}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Metadata row */}
        <div className="space-y-2.5 py-3 border-y border-white/[0.08] text-sm">
          <div className="flex items-center justify-between">
            <span className="text-[#8e8e93] flex items-center gap-2">
              <CallDirectionIcon direction={record.direction} className="w-4 h-4" />
              {directionLabel}
            </span>
            <span className="text-zinc-200 tabular-nums text-xs">
              {formatFullDateTime(record.timestamp)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#8e8e93] flex items-center gap-2">
              <SimBadgeIcon slot={record.sim} className="w-[12px] h-[14px]" />
              SIM {record.sim} · {simProfiles[record.sim].shortName}
            </span>
            {record.hd && <HdBadgeIcon className="w-[20px] h-[14px] text-zinc-300" />}
          </div>
          {record.responsePreview && (
            <p className="text-xs text-zinc-400 pt-1 leading-relaxed">
              {record.responsePreview}
            </p>
          )}
        </div>

        {/* Dual SIM green split pill + WhatsApp */}
        <div className="flex items-center gap-3">
          <div className="flex-1 flex h-[48px] rounded-full overflow-hidden bg-[#20d15d]">
            <button
              type="button"
              onClick={() => {
                onClose();
                onDial(record.target, 1);
              }}
              className="flex-1 flex items-center justify-center gap-1.5 text-white text-xs font-semibold hover:bg-white/10 cursor-pointer"
            >
              <SimCallHandset slot={1} className="w-5 h-5" />
              SIM 1
            </button>
            <div className="w-px h-full bg-white/30" />
            <button
              type="button"
              onClick={() => {
                onClose();
                onDial(record.target, 2);
              }}
              className="flex-1 flex items-center justify-center gap-1.5 text-white text-xs font-semibold hover:bg-white/10 cursor-pointer"
            >
              <SimCallHandset slot={2} className="w-5 h-5" />
              SIM 2
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              onWhatsApp(record.target);
            }}
            className="w-[48px] h-[48px] rounded-full bg-[#20d15d] hover:bg-[#2ce06a] text-white flex items-center justify-center cursor-pointer shrink-0"
            aria-label="WhatsApp offline shortcut"
          >
            <WhatsAppIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Secondary actions */}
        <div className="flex items-center justify-between pt-1">
          {!contact ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onSaveContact(record.target);
              }}
              className="h-9 px-3 rounded-lg text-xs font-medium text-[#2b7fff] hover:bg-[#2b7fff]/12 flex items-center gap-1.5 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              Save to Contacts
            </button>
          ) : (
            <span className="text-xs text-[#8e8e93]">Saved in Contacts</span>
          )}

          <button
            type="button"
            onClick={() => {
              onDelete(record.id);
              onClose();
            }}
            className="h-9 px-3 rounded-lg text-xs font-medium text-[#f05252] hover:bg-[#f05252]/12 flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            Delete entry
          </button>
        </div>
      </div>
    </div>
  );
};
