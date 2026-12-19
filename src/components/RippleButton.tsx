import React, { useCallback, useRef, useState } from 'react';

interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
}

interface RippleButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  rippleColor?: string;
}

/** Tactile native Android ripple button wrapper for authentic HiOS press feedback */
export const RippleButton: React.FC<RippleButtonProps> = ({
  rippleColor = 'rgba(255, 255, 255, 0.22)',
  className = '',
  children,
  onPointerDown,
  ...props
}) => {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const nextId = useRef(0);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const x = e.clientX > 0 ? e.clientX - rect.left : rect.width / 2;
      const y = e.clientY > 0 ? e.clientY - rect.top : rect.height / 2;
      const id = nextId.current++;
      setRipples((prev) => [...prev.slice(-2), { id, x, y, size }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 450);
      onPointerDown?.(e);
    },
    [onPointerDown]
  );

  const hasCustomPosition = /\b(absolute|fixed|sticky)\b/.test(className);

  return (
    <button
      {...props}
      onPointerDown={handlePointerDown}
      className={`${hasCustomPosition ? '' : 'relative'} overflow-hidden ${className}`}
    >
      {children}
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          className="pointer-events-none absolute rounded-full animate-hios-ripple"
          style={{
            left: r.x,
            top: r.y,
            width: r.size,
            height: r.size,
            backgroundColor: rippleColor,
          }}
        />
      ))}
    </button>
  );
};
