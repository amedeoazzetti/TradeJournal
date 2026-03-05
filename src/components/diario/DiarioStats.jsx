import React from "react";
import { TrendingUp, TrendingDown, Target } from "lucide-react";

export default function DiarioStats({ trades }) {
  const total = trades.length;
  const wins = trades.filter(t => t.outcome === "win").length;
  const losses = trades.filter(t => t.outcome === "loss").length;

  const stats = [
    { label: "Totale", value: total, icon: Target, color: "text-[#00d4ff]", bg: "bg-[#00d4ff]/10" },
    { label: "Vinti", value: wins, icon: TrendingUp, color: "text-[#00f5a0]", bg: "bg-[#00f5a0]/10" },
    { label: "Persi", value: losses, icon: TrendingDown, color: "text-[#ff4757]", bg: "bg-[#ff4757]/10" },
  ];

  return (
    <div className="grid grid-cols-3 gap-3">
      {stats.map(s => (
        <div key={s.label} className="glass-card rounded-xl p-4 text-center">
          <div className={`w-8 h-8 rounded-lg ${s.bg} flex items-center justify-center mx-auto mb-2`}>
            <s.icon className={`w-4 h-4 ${s.color}`} />
          </div>
          <p className={`text-2xl font-bold font-mono ${s.color}`}>{s.value}</p>
          <p className="text-[10px] text-gray-500 uppercase tracking-wider mt-1">{s.label}</p>
        </div>
      ))}
    </div>
  );
}