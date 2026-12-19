import React from 'react';
import { Edit3, Star, Trash2, X } from 'lucide-react';
import { Contact, SimProfile, SimSlot } from '../types/dialer';
import { SimCallHandset, WhatsAppIcon } from './HiOsIcons';

interface ContactDetailModalProps {
  contact: Contact;
  simProfiles: Record<SimSlot, SimProfile>;
  onDial: (target: string, sim: SimSlot) => void;
  onWhatsApp: (target: string) => void;
  onEdit: (contact: Contact) => void;
  onToggleFavorite: (id: string) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export const ContactDetailModal: React.FC<ContactDetailModalProps> = ({
  contact,
  simProfiles,
  onDial,
  onWhatsApp,
  onEdit,
  onToggleFavorite,
  onDelete,
  onClose,
}) => {
  const initials = contact.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Contact details"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[380px] rounded-t-[28px] sm:rounded-[24px] bg-[#141418] border border-white/[0.1] p-5 space-y-5 animate-ussd-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-14 h-14 rounded-full bg-[#222228] text-white text-lg font-semibold flex items-center justify-center shrink-0">
              {initials || '#'}
            </div>
            <div className="min-w-0">
              <h2 className="text-xl font-semibold text-white truncate">
                {contact.name}
              </h2>
              <p className="text-sm font-mono text-[#8e8e93] tabular-nums">
                {contact.phone}
              </p>
              {contact.note && (
                <p className="text-xs text-zinc-500 mt-0.5 truncate">{contact.note}</p>
              )}
            </div>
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

        {/* Split SIM 1 | SIM 2 + WhatsApp */}
        <div className="flex items-center gap-3">
          <div className="flex-1 flex h-[48px] rounded-full overflow-hidden bg-[#20d15d]">
            <button
              type="button"
              onClick={() => {
                onClose();
                onDial(contact.phone, 1);
              }}
              className="flex-1 flex items-center justify-center gap-1.5 text-white text-xs font-semibold hover:bg-white/10 cursor-pointer"
            >
              <SimCallHandset slot={1} className="w-5 h-5" />
              {simProfiles[1].shortName}
            </button>
            <div className="w-px h-full bg-white/30" />
            <button
              type="button"
              onClick={() => {
                onClose();
                onDial(contact.phone, 2);
              }}
              className="flex-1 flex items-center justify-center gap-1.5 text-white text-xs font-semibold hover:bg-white/10 cursor-pointer"
            >
              <SimCallHandset slot={2} className="w-5 h-5" />
              {simProfiles[2].shortName}
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              onWhatsApp(contact.phone);
            }}
            className="w-[48px] h-[48px] rounded-full bg-[#20d15d] hover:bg-[#2ce06a] text-white flex items-center justify-center cursor-pointer shrink-0"
            aria-label="WhatsApp offline shortcut"
          >
            <WhatsAppIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-white/[0.08]">
          <button
            type="button"
            onClick={() => onToggleFavorite(contact.id)}
            className="h-9 px-3 rounded-lg text-xs font-medium text-zinc-200 hover:bg-white/[0.08] flex items-center gap-1.5 cursor-pointer"
          >
            <Star
              className={`w-4 h-4 ${
                contact.favorite ? 'fill-amber-400 text-amber-400' : ''
              }`}
            />
            {contact.favorite ? 'Favorited' : 'Favorite'}
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(contact);
              }}
              className="h-9 px-3 rounded-lg text-xs font-medium text-[#2b7fff] hover:bg-[#2b7fff]/12 flex items-center gap-1.5 cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => {
                onDelete(contact.id);
                onClose();
              }}
              className="h-9 px-3 rounded-lg text-xs font-medium text-[#f05252] hover:bg-[#f05252]/12 flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
