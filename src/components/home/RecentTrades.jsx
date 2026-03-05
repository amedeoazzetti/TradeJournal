import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowUpRight, ArrowDownRight, ArrowRight } from "lucide-react";
import { format } from "date-fns";
import { it } from "date-fns/locale";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export default function RecentTrades({ trades }) {
  const recent = trades.slice(0, 5);

  if (recent.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-8 text-center">
        <p className="text-gray-500 mb-4">Nessun trade registrato ancora.</p>
        <Link
          to={createPageUrl("Diario")}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#00f5a0] to-[#00d4ff] text-[#0a0e17] font-semibold text-sm hover:opacity-90 transition-opacity"
        >
          Aggiungi il primo trade
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">Ultimi Trade</h2>
        <Link
          to={createPageUrl("Diario")}
          className="flex items-center gap-2 text-[#00d4ff] text-sm font-medium hover:underline"
        >
          Vai al Diario
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="space-y-2">
        {recent.map((trade, i) => (
          <motion.div
            key={trade.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="glass-card rounded-xl p-4 hover:bg-white/5 transition-colors"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0",
                  trade.direction === "long" ? "bg-[#00f5a0]/10" : "bg-[#ff4757]/10"
                )}>
                  {trade.direction === "long" ? (
                    <ArrowUpRight className="w-5 h-5 text-[#00f5a0]" />
                  ) : (
                    <ArrowDownRight className="w-5 h-5 text-[#ff4757]" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-white text-sm">{trade.symbol}</span>
                    <span className={cn(
                      "text-[10px] uppercase font-bold px-2 py-0.5 rounded-full",
                      trade.direction === "long"
                        ? "bg-[#00f5a0]/10 text-[#00f5a0]"
                        : "bg-[#ff4757]/10 text-[#ff4757]"
                    )}>
                      {trade.direction}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {trade.entry_price} → {trade.exit_price}
                  </p>
                </div>
              </div>

              <div className="text-right flex-shrink-0">
                <p className={cn(
                  "font-mono font-bold text-sm",
                  trade.outcome === "win" ? "text-[#00f5a0] glow-green" : 
                  trade.outcome === "loss" ? "text-[#ff4757] glow-red" : "text-gray-400"
                )}>
                  {trade.result_pips != null ? (
                    <>
                      {trade.result_pips > 0 ? "+" : ""}{trade.result_pips} pips
                    </>
                  ) : (
                    trade.outcome === "win" ? "WIN" : trade.outcome === "loss" ? "LOSS" : "BE"
                  )}
                </p>
                <p className="text-[10px] text-gray-600 mt-0.5">
                  {trade.entry_date ? format(new Date(trade.entry_date), "dd MMM yyyy", { locale: it }) : "—"}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <Link
        to={createPageUrl("Diario")}
        className="block w-full text-center py-4 rounded-2xl bg-gradient-to-r from-[#00f5a0] to-[#00d4ff] text-[#0a0e17] font-bold text-sm hover:opacity-90 transition-all duration-300 mt-4"
      >
        Vai al Diario Completo →
      </Link>
    </div>
  );
}