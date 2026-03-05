import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { TrendingUp, BarChart3, Flame, DollarSign, Percent } from "lucide-react";

import { calcPips } from "@/components/utils/tradeUtils";
import NYCountdown from "@/components/home/NYCountdown";
import StatCard from "@/components/home/StatCard";
import RecentTrades from "@/components/home/RecentTrades";

export default function Home() {
  const { data: trades = [], isLoading } = useQuery({
    queryKey: ["trades"],
    queryFn: () => base44.entities.Trade.list("-created_date", 200),
  });

  const total = trades.length;
  const wins = trades.filter(t => t.outcome === "win").length;
  const losses = trades.filter(t => t.outcome === "loss").length;
  const winRate = total > 0 ? ((wins / total) * 100).toFixed(1) : "0.0";

  // Streak calculation
  const getStreak = () => {
    if (trades.length === 0) return { type: "none", count: 0 };
    const sorted = [...trades].sort((a, b) => new Date(b.entry_date || b.created_date) - new Date(a.entry_date || a.created_date));
    const firstOutcome = sorted[0]?.outcome;
    if (!firstOutcome || firstOutcome === "breakeven") return { type: "none", count: 0 };
    let count = 0;
    for (const t of sorted) {
      if (t.outcome === firstOutcome) count++;
      else break;
    }
    return { type: firstOutcome, count };
  };

  const streak = getStreak();

  // Profit calculation
  const totalPips = trades.reduce((sum, t) => sum + calcPips(t), 0);

  // Profit Factor
  const grossProfit = trades.filter(t => calcPips(t) > 0).reduce((s, t) => s + calcPips(t), 0);
  const grossLoss = Math.abs(trades.filter(t => calcPips(t) < 0).reduce((s, t) => s + calcPips(t), 0));
  const profitFactor = grossLoss > 0 ? (grossProfit / grossLoss).toFixed(2) : grossProfit > 0 ? "∞" : "0.00";

  const sortedTrades = [...trades].sort((a, b) => new Date(b.entry_date || b.created_date) - new Date(a.entry_date || a.created_date));

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-2 border-[#00f5a0] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <NYCountdown />

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <StatCard title="Trade Totali" value={total} icon={BarChart3} color="blue" />
        <StatCard title="Win Rate" value={`${winRate}%`} icon={Percent} color="green" />
        <StatCard
          title="Streak"
          value={streak.count > 0 ? `${streak.count} ${streak.type === "win" ? "W" : "L"}` : "—"}
          icon={Flame}
          color={streak.type === "win" ? "green" : streak.type === "loss" ? "red" : "blue"}
        />
        <StatCard
          title="Profitto (pips)"
          value={totalPips > 0 ? `+${totalPips}` : totalPips}
          icon={DollarSign}
          color={totalPips >= 0 ? "green" : "red"}
        />
        <StatCard
          title="Profit Factor"
          value={profitFactor}
          icon={TrendingUp}
          color="purple"
        />
      </div>

      <RecentTrades trades={sortedTrades} />
    </div>
  );
}