import { useState, useEffect } from 'react';
import { Flame } from 'lucide-react';

interface CountdownTimerProps {
  endsAt: string;
  className?: string;
}

function getTimeLeft(endsAt: string) {
  const diff = new Date(endsAt).getTime() - Date.now();
  if (diff <= 0) return null;

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  return { hours, minutes, seconds };
}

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

  const pad = (n: number) => n.toString().padStart(2, '0');

  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      <Flame className="w-3 h-3 text-destructive animate-pulse" />
      <div className="flex items-center gap-0.5">
        <span className="bg-foreground/90 text-background text-[10px] font-bold px-1.5 py-0.5 rounded-md tabular-nums min-w-[24px] text-center">
          {pad(timeLeft.hours)}
        </span>
        <span className="text-[10px] font-bold opacity-60">:</span>
        <span className="bg-foreground/90 text-background text-[10px] font-bold px-1.5 py-0.5 rounded-md tabular-nums min-w-[24px] text-center">
          {pad(timeLeft.minutes)}
        </span>
        <span className="text-[10px] font-bold opacity-60">:</span>
        <span className="bg-foreground/90 text-background text-[10px] font-bold px-1.5 py-0.5 rounded-md tabular-nums min-w-[24px] text-center">
          {pad(timeLeft.seconds)}
        </span>
      </div>
    </div>
  );
}
