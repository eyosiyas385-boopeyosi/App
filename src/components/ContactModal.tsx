import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Contact, SimSlot } from '../types/dialer';

interface ContactModalProps {
  initial?: Partial<Contact>;
  onSave: (data: Omit<Contact, 'id'>, existingId?: string) => void;
  onClose: () => void;
}

export const ContactModal: React.FC<ContactModalProps> = ({
  initial,
  onSave,
  onClose,
}) => {
  const [name, setName] = useState(initial?.name ?? '');
  const [phone, setPhone] = useState(initial?.phone ?? '');
  const [note, setNote] = useState(initial?.note ?? '');
  const [favorite, setFavorite] = useState(initial?.favorite ?? false);
  const [preferredSim, setPreferredSim] = useState<SimSlot>(initial?.preferredSim ?? 1);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Enter a contact name.');
      return;
    }
    if (!phone.trim()) {
      setError('Enter a phone number or USSD code.');
      return;
    }
    onSave(
      {
        name: name.trim(),
        phone: phone.trim(),
        note: note.trim() || undefined,
        favorite,
        preferredSim,
      },
      initial?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={initial?.id ? 'Edit contact' : 'New contact'}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[360px] rounded-2xl bg-[#16161a] border border-white/[0.1] p-5 space-y-4 animate-ussd-enter"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">
            {initial?.id ? 'Edit Contact' : 'New Contact'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Balance Check or Abel"
              className="w-full h-10 px-3 rounded-xl bg-[#0e0e11] border border-white/[0.08] text-sm text-white focus:outline-none focus:border-[#00c853]"
              autoFocus
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Phone Number or USSD Code
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="*804# or +251 911 000 000"
              className="w-full h-10 px-3 rounded-xl bg-[#0e0e11] border border-white/[0.08] text-sm font-mono text-white focus:outline-none focus:border-[#00c853]"
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Note (optional)</label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Quick label"
              className="w-full h-10 px-3 rounded-xl bg-[#0e0e11] border border-white/[0.08] text-sm text-white focus:outline-none focus:border-[#00c853]"
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-zinc-400 mr-1">Default SIM</span>
              {([1, 2] as SimSlot[]).map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setPreferredSim(slot)}
                  className={`px-3 h-8 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                    preferredSim === slot
                      ? 'bg-[#00c853] text-black font-semibold'
                      : 'bg-[#0e0e11] text-zinc-400 hover:text-white'
                  }`}
                >
                  SIM {slot}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={favorite}
                onChange={(e) => setFavorite(e.target.checked)}
                className="accent-[#00c853] w-4 h-4 rounded"
              />
              Favorite
            </label>
          </div>
        </div>

        {error && <p className="text-xs text-red-400">{error}</p>}

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-xl text-xs font-medium text-zinc-300 hover:text-white hover:bg-white/[0.08] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-9 px-4 rounded-xl bg-[#00c853] hover:bg-[#00e676] text-black text-xs font-bold cursor-pointer"
          >
            Save Contact
          </button>
        </div>
      </form>
    </div>
  );
};
