import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval,
  isSameMonth, isSameDay, addMonths, subMonths, getDay
} from "date-fns";
import { it } from "date-fns/locale";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { calcPips } from "@/components/utils/tradeUtils";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export default function Calendario() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(null);

  const { data: trades = [], isLoading } = useQuery({
    queryKey: ["trades"],
    queryFn: () => base44.entities.Trade.list("-created_date", 500),
  });

  // Map: "yyyy-MM-dd" -> { pips, count, trades[] }
  const dayMap = {};
  trades.forEach(t => {
    if (!t.entry_date) return;
    const key = format(new Date(t.entry_date), "yyyy-MM-dd");
    if (!dayMap[key]) dayMap[key] = { pips: 0, count: 0, trades: [] };
    dayMap[key].pips += calcPips(t);
    dayMap[key].count += 1;
    dayMap[key].trades.push(t);
  });

  // Monthly profit
  const monthDays = eachDayOfInterval({ start: startOfMonth(currentMonth), end: endOfMonth(currentMonth) });
  const monthlyPips = monthDays.reduce((sum, day) => {
    const key = format(day, "yyyy-MM-dd");
    return sum + (dayMap[key]?.pips || 0);
  }, 0);
  const monthlyTrades = monthDays.reduce((sum, day) => {
    const key = format(day, "yyyy-MM-dd");
    return sum + (dayMap[key]?.count || 0);
  }, 0);

  // Calendar grid (start from Monday)
  const firstDay = startOfMonth(currentMonth);
  const lastDay = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: firstDay, end: lastDay });

  // padding before
  let startPad = getDay(firstDay) - 1;
  if (startPad < 0) startPad = 6;

  const selectedKey = selectedDay ? format(selectedDay, "yyyy-MM-dd") : null;
  const selectedData = selectedKey ? dayMap[selectedKey] : null;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-2 border-[#00f5a0] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Calendario</h1>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCurrentMonth(m => subMonths(m, 1))}
            className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-white font-semibold min-w-[130px] text-center">
            {format(currentMonth, "MMMM yyyy", { locale: it })}
          </span>
          <button
            onClick={() => setCurrentMonth(m => addMonths(m, 1))}
            className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Monthly summary */}
      <div className="grid grid-cols-3 gap-3">
        <div className="glass-card rounded-2xl p-4 text-center">
          <p className="text-[10px] uppercase tracking-widest text-gray-500 mb-1">Profitto Mensile</p>
          <p className={cn("text-2xl font-bold font-mono", monthlyPips >= 0 ? "text-[#00f5a0]" : "text-[#ff4757]")}>
            {monthlyPips > 0 ? "+" : ""}{monthlyPips.toFixed(1)} pips
          </p>
        </div>
        <div className="glass-card rounded-2xl p-4 text-center">
          <p className="text-[10px] uppercase tracking-widest text-gray-500 mb-1">Trade del Mese</p>
          <p className="text-2xl font-bold font-mono text-[#00d4ff]">{monthlyTrades}</p>
        </div>
        <div className="glass-card rounded-2xl p-4 text-center">
          <p className="text-[10px] uppercase tracking-widest text-gray-500 mb-1">Giorni Attivi</p>
          <p className="text-2xl font-bold font-mono text-[#a855f7]">
            {monthDays.filter(d => dayMap[format(d, "yyyy-MM-dd")]?.count > 0).length}
          </p>
        </div>
      </div>

      {/* Calendar grid */}
      <div className="glass-card rounded-2xl p-4">
        {/* Weekday headers */}
        <div className="grid grid-cols-7 mb-2">
          {["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"].map(d => (
            <div key={d} className="text-center text-[10px] uppercase tracking-wider text-gray-600 py-2">{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {/* empty cells */}
          {Array.from({ length: startPad }).map((_, i) => (
            <div key={`pad-${i}`} />
          ))}

          {days.map(day => {
            const key = format(day, "yyyy-MM-dd");
            const data = dayMap[key];
            const isSelected = selectedDay && isSameDay(day, selectedDay);
            const isToday = isSameDay(day, new Date());
            const pips = data?.pips || 0;

            return (
              <button
                key={key}
                onClick={() => setSelectedDay(isSelected ? null : day)}
                className={cn(
                  "relative aspect-square rounded-xl flex flex-col items-center justify-center transition-all p-1",
                  isSelected ? "ring-2 ring-[#00d4ff]" : "",
                  isToday && !isSelected ? "ring-1 ring-white/20" : "",
                  data ? (pips >= 0 ? "bg-[#00f5a0]/10 hover:bg-[#00f5a0]/20" : "bg-[#ff4757]/10 hover:bg-[#ff4757]/20") : "hover:bg-white/5"
                )}
              >
                <span className={cn("text-xs font-semibold", isToday ? "text-white" : "text-gray-400")}>
                  {format(day, "d")}
                </span>
                {data && (
                  <span className={cn("text-[9px] font-mono font-bold leading-tight", pips >= 0 ? "text-[#00f5a0]" : "text-[#ff4757]")}>
                    {pips > 0 ? "+" : ""}{pips.toFixed(0)}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected day detail */}
      <AnimatePresence>
        {selectedDay && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="glass-card rounded-2xl p-5"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-white">
                {format(selectedDay, "EEEE dd MMMM yyyy", { locale: it })}
              </h2>
              {selectedData && (
                <span className={cn("font-mono font-bold text-lg", selectedData.pips >= 0 ? "text-[#00f5a0]" : "text-[#ff4757]")}>
                  {selectedData.pips > 0 ? "+" : ""}{selectedData.pips.toFixed(1)} pips
                </span>
              )}
            </div>

            {!selectedData ? (
              <p className="text-gray-600 text-sm">Nessun trade in questo giorno.</p>
            ) : (
              <div className="space-y-2">
                {selectedData.trades.map(t => (
                  <div key={t.id} className="flex items-center justify-between px-4 py-3 rounded-xl bg-white/5">
                    <div className="flex items-center gap-3">
                      <span className={cn("w-2 h-2 rounded-full", t.direction === "long" ? "bg-[#00f5a0]" : "bg-[#ff4757]")} />
                      <span className="font-semibold text-white text-sm">{t.symbol}</span>
                      <span className="text-xs text-gray-500 uppercase">{t.direction} • {t.timeframe}</span>
                    </div>
                    <span className={cn("font-mono font-bold text-sm", (t.result_pips || 0) >= 0 ? "text-[#00f5a0]" : "text-[#ff4757]")}>
                      {(t.result_pips || 0) > 0 ? "+" : ""}{(t.result_pips || 0).toFixed(1)} pips
                    </span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}