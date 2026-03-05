import React, { useState, useEffect } from "react";
import { Clock, Zap } from "lucide-react";

export default function NYCountdown() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const getNextNYOpen = () => {
    // NY morning session = 15:30 Italian time (CET/CEST)
    const today = new Date(now);
    // Use Italy timezone offset
    const italyTime = new Date(now.toLocaleString("en-US", { timeZone: "Europe/Rome" }));
    
    const nyOpen = new Date(italyTime);
    nyOpen.setHours(15, 30, 0, 0);

    if (italyTime >= nyOpen) {
      // Already past today's open, get tomorrow's
      nyOpen.setDate(nyOpen.getDate() + 1);
    }
    // Skip weekends
    while (nyOpen.getDay() === 0 || nyOpen.getDay() === 6) {
      nyOpen.setDate(nyOpen.getDate() + 1);
    }

    const diff = nyOpen - italyTime;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    return { hours, minutes, seconds };
  };

  const isMarketOpen = () => {
    const italyTime = new Date(now.toLocaleString("en-US", { timeZone: "Europe/Rome" }));
    const h = italyTime.getHours();
    const m = italyTime.getMinutes();
    const day = italyTime.getDay();
    if (day === 0 || day === 6) return false;
    // NY session roughly 15:30 - 22:00 Italian
    return (h > 15 || (h === 15 && m >= 30)) && h < 22;
  };

  const countdown = getNextNYOpen();
  const marketOpen = isMarketOpen();

  const italyTime = new Date(now.toLocaleString("en-US", { timeZone: "Europe/Rome" }));

  return (
    <div className="glass-card rounded-2xl p-6 neon-border-blue">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-gray-400 text-sm mb-1">Buon trading!</p>
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-[#00d4ff]" />
            <span className="text-2xl font-mono font-bold text-white">
              {italyTime.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
            </span>
            <span className="text-gray-500 text-sm">
              {italyTime.toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {marketOpen ? (
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#00f5a0]/10 border border-[#00f5a0]/20">
              <Zap className="w-4 h-4 text-[#00f5a0] animate-pulse" />
              <span className="text-[#00f5a0] font-semibold text-sm">NY SESSION LIVE</span>
            </div>
          ) : (
            <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-white/5 border border-white/10">
              <span className="text-gray-400 text-xs uppercase tracking-wider">NY Open</span>
              <div className="flex items-center gap-1 font-mono text-lg">
                <span className="bg-[#00d4ff]/10 text-[#00d4ff] px-2 py-1 rounded-lg font-bold">
                  {String(countdown.hours).padStart(2, "0")}
                </span>
                <span className="text-gray-500">:</span>
                <span className="bg-[#00d4ff]/10 text-[#00d4ff] px-2 py-1 rounded-lg font-bold">
                  {String(countdown.minutes).padStart(2, "0")}
                </span>
                <span className="text-gray-500">:</span>
                <span className="bg-[#00d4ff]/10 text-[#00d4ff] px-2 py-1 rounded-lg font-bold">
                  {String(countdown.seconds).padStart(2, "0")}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}