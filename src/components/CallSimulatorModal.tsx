import React, { useEffect, useState } from 'react';
import { Mic, MicOff, PhoneOff, Volume2 } from 'lucide-react';
import { SimProfile, SimSlot } from '../types/dialer';

interface CallSimulatorModalProps {
  target: string;
  contactName?: string;
  simSlot: SimSlot;
  simProfile: SimProfile;
  onEnd: (durationSec: number) => void;
}

export const CallSimulatorModal: React.FC<CallSimulatorModalProps> = ({
  target,
  contactName,
  simSlot,
  simProfile,
  onEnd,
}) => {
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');

  return (
    <div
      className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-between pt-[max(env(safe-area-inset-top),3.5rem)] pb-[max(env(safe-area-inset-bottom),3.5rem)] px-6 animate-ussd-enter"
      role="dialog"
      aria-modal="true"
      aria-label="Simulated Offline Call"
    >
      <div className="text-center space-y-2 mt-4">
        <p className="text-xs text-zinc-400">
          Simulated Offline Call · SIM {simSlot} ({simProfile.shortName})
        </p>
        <h2 className="text-3xl font-semibold text-white tracking-tight">
          {contactName || target}
        </h2>
        {contactName && (
          <p className="font-mono text-sm text-zinc-400 tabular-nums">{target}</p>
        )}
        <p className="font-mono text-lg text-[#00c853] tabular-nums pt-2">
          {mins}:{secs}
        </p>
      </div>

      <div className="w-full max-w-[300px] space-y-10 mb-4">
        <div className="grid grid-cols-2 gap-6 justify-items-center">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="flex flex-col items-center gap-2 cursor-pointer"
          >
            <div
              className={`w-16 h-16 rounded-full flex items-center justify-center transition-colors ${
                muted ? 'bg-white text-black' : 'bg-[#1a1a1f] text-white hover:bg-[#26262e]'
              }`}
            >
              {muted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
            </div>
            <span className="text-xs text-zinc-400">Mute</span>
          </button>

          <button
            type="button"
            onClick={() => setSpeaker((s) => !s)}
            className="flex flex-col items-center gap-2 cursor-pointer"
          >
            <div
              className={`w-16 h-16 rounded-full flex items-center justify-center transition-colors ${
                speaker ? 'bg-white text-black' : 'bg-[#1a1a1f] text-white hover:bg-[#26262e]'
              }`}
            >
              <Volume2 className="w-6 h-6" />
            </div>
            <span className="text-xs text-zinc-400">Speaker</span>
          </button>
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => onEnd(seconds)}
            className="w-[72px] h-[72px] rounded-full bg-red-600 hover:bg-red-500 active:scale-95 text-white flex items-center justify-center shadow-lg transition-all cursor-pointer"
            aria-label="End simulated call"
          >
            <PhoneOff className="w-7 h-7" />
          </button>
        </div>
      </div>
    </div>
  );
};
