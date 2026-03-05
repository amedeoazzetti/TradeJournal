import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { TrendingUp, TrendingDown, BarChart3, Target, Zap, Trophy } from "lucide-react";
import { calcPips } from "@/components/utils/tradeUtils";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend
} from "recharts";
import { format, startOfWeek, endOfWeek } from "date-fns";
import { it } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const StatBox = ({ label, value, color = "text-white", sub }) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    className="glass-card rounded-2xl p-5"
  >
    <p className="text-[10px] uppercase tracking-widest text-gray-500 mb-1">{label}</p>
    <p className={cn("text-3xl font-bold font-mono", color)}>{value}</p>
    {sub && <p className="text-xs text-gray-600 mt-1">{sub}</p>}
  </motion.div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1e293b] border border-white/10 rounded-xl px-4 py-3 text-sm">
      <p className="text-gray-400 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }} className="font-mono font-bold">
          {p.value > 0 ? "+" : ""}{p.value} pips
        </p>
      ))}
    </div>
  );
};

export default function Statistiche() {
  const { data: trades = [], isLoading } = useQuery({
    queryKey: ["trades"],
    queryFn: () => base44.entities.Trade.list("-created_date", 500),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-2 border-[#00f5a0] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const total = trades.length;
  const wins = trades.filter(t => t.outcome === "win").length;
  const losses = trades.filter(t => t.outcome === "loss").length;
  const winRate = total > 0 ? ((wins / total) * 100).toFixed(1) : "0.0";
  const totalPips = trades.reduce((s, t) => s + calcPips(t), 0);
  const avgPips = total > 0 ? (totalPips / total).toFixed(1) : "0.0";

  // Best trade
  const bestTrade = trades.reduce((best, t) => {
    if (!best || calcPips(t) > calcPips(best)) return t;
    return best;
  }, null);

  // Weekly performance
  const weeklyMap = {};
  trades.forEach(t => {
    if (!t.entry_date) return;
    const weekStart = format(startOfWeek(new Date(t.entry_date), { weekStartsOn: 1 }), "dd/MM", { locale: it });
    if (!weeklyMap[weekStart]) weeklyMap[weekStart] = 0;
    weeklyMap[weekStart] += calcPips(t);
  });
  const weeklyData = Object.entries(weeklyMap)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-10)
    .map(([week, pips]) => ({ week, pips: parseFloat(pips.toFixed(1)) }));

  // Symbol distribution
  const symbolMap = {};
  trades.forEach(t => {
    if (!t.symbol) return;
    symbolMap[t.symbol] = (symbolMap[t.symbol] || 0) + 1;
  });
  const symbolData = Object.entries(symbolMap)
    .sort((a, b) => b[1] - a[1])
    .map(([name, value]) => ({ name, value }));

  const PIE_COLORS = ["#00f5a0", "#00d4ff", "#a855f7", "#ff4757", "#fbbf24", "#f97316", "#ec4899"];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Statistiche</h1>

      {/* KPI row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatBox label="Win Rate" value={`${winRate}%`} color="text-[#00f5a0]" />
        <StatBox label="Trade Totali" value={total} color="text-[#00d4ff]" />
        <StatBox label="Vinti" value={wins} color="text-[#00f5a0]" />
        <StatBox label="Persi" value={losses} color="text-[#ff4757]" />
        <StatBox label="Pips Totali" value={totalPips > 0 ? `+${totalPips.toFixed(1)}` : totalPips.toFixed(1)} color={totalPips >= 0 ? "text-[#00f5a0]" : "text-[#ff4757]"} />
        <StatBox label="Media Pips" value={avgPips > 0 ? `+${avgPips}` : avgPips} color={parseFloat(avgPips) >= 0 ? "text-[#00f5a0]" : "text-[#ff4757]"} />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly performance */}
        <div className="glass-card rounded-2xl p-5">
          <h2 className="text-sm font-semibold text-gray-300 mb-4 uppercase tracking-wider">Performance Settimanale (pips)</h2>
          {weeklyData.length === 0 ? (
            <p className="text-gray-600 text-sm text-center py-8">Nessun dato</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={weeklyData} barSize={28}>
                <XAxis dataKey="week" tick={{ fill: "#6b7280", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#6b7280", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="pips" radius={[6, 6, 0, 0]}>
                  {weeklyData.map((entry, i) => (
                    <Cell key={i} fill={entry.pips >= 0 ? "#00f5a0" : "#ff4757"} fillOpacity={0.8} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Symbol pie */}
        <div className="glass-card rounded-2xl p-5">
          <h2 className="text-sm font-semibold text-gray-300 mb-4 uppercase tracking-wider">Coppie più scambiate</h2>
          {symbolData.length === 0 ? (
            <p className="text-gray-600 text-sm text-center py-8">Nessun dato</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={symbolData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={{ stroke: "#4b5563" }}
                >
                  {symbolData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12 }}
                  labelStyle={{ color: "#9ca3af" }}
                  itemStyle={{ color: "#fff" }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Best trade */}
      {bestTrade && (
        <div className="glass-card rounded-2xl p-5 border border-[#00f5a0]/20 neon-border-green">
          <div className="flex items-center gap-2 mb-3">
            <Trophy className="w-5 h-5 text-amber-400" />
            <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">Miglior Trade</h2>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <div>
              <p className="text-2xl font-bold text-white">{bestTrade.symbol}</p>
              <p className="text-xs text-gray-500 uppercase">{bestTrade.direction} • {bestTrade.timeframe}</p>
            </div>
            <div className="text-[#00f5a0] font-mono text-3xl font-bold glow-green">
              +{bestTrade.result_pips} pips
            </div>
            {bestTrade.risk_reward && (
              <div className="text-[#00d4ff] font-mono text-lg">R:R {bestTrade.risk_reward}</div>
            )}
            {bestTrade.entry_date && (
              <div className="text-xs text-gray-500 ml-auto">
                {format(new Date(bestTrade.entry_date), "dd MMMM yyyy", { locale: it })}
              </div>
            )}
            {bestTrade.setup && (
              <div className="w-full text-xs text-gray-400 bg-white/5 rounded-lg px-3 py-2 mt-1">
                {bestTrade.setup}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}