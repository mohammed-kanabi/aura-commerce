import { useState, useEffect } from 'react';
import { Flame } from 'lucide-react';

interface CountdownTimerProps {
  endsAt: string;
  className?: string;
}

function getTimeLeft(endsAt: string) {
  const diff = new Date(endsAt).getTime() - Date.now();
  if (diff <= 0) return null;

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  return { days, hours, minutes, seconds };
}

const pad = (n: number) => n.toString().padStart(2, '0');

export function CountdownTimer({ endsAt, className = '' }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState(getTimeLeft(endsAt));

  useEffect(() => {
    const interval = setInterval(() => {
      const left = getTimeLeft(endsAt);
      setTimeLeft(left);
      if (!left) clearInterval(interval);
    }, 1000);
    return () => clearInterval(interval);
  }, [endsAt]);

  if (!timeLeft) return null;

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      {/* Dark pill background with fire icon */}
      <div className="flex items-center gap-1.5 bg-neutral-900/85 backdrop-blur-sm rounded-xl px-2.5 py-1.5 shadow-lg">
        <Flame className="w-3 h-3 text-orange-400 flex-shrink-0" />
        <div className="flex items-center gap-0.5">
          {timeLeft.days > 0 && (
            <>
              <span className="text-[11px] font-bold text-white tabular-nums">{timeLeft.days}d</span>
              <span className="text-[10px] text-white/40 mx-0.5">·</span>
            </>
          )}
          <span className="text-[11px] font-bold text-white tabular-nums">{pad(timeLeft.hours)}</span>
          <span className="text-[10px] text-orange-400 font-bold mx-[1px]">:</span>
          <span className="text-[11px] font-bold text-white tabular-nums">{pad(timeLeft.minutes)}</span>
          <span className="text-[10px] text-orange-400 font-bold mx-[1px]">:</span>
          <span className="text-[11px] font-bold text-orange-300 tabular-nums">{pad(timeLeft.seconds)}</span>
        </div>
      </div>
    </div>
  );
}
