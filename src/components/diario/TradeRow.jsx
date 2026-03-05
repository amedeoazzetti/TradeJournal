import React, { useState } from "react";
import { ArrowUpRight, ArrowDownRight, ChevronDown, Star, Pencil, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { it } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";

export default function TradeRow({ trade, onEdit, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = trade.direction === "long";
  const isWin = trade.outcome === "win";
  const isBE = trade.outcome === "breakeven";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-xl overflow-hidden"
    >
      {/* Main row */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors text-left"
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className={cn(
            "w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0",
            isLong ? "bg-[#00f5a0]/10" : "bg-[#ff4757]/10"
          )}>
            {isLong ? (
              <ArrowUpRight className="w-4 h-4 text-[#00f5a0]" />
            ) : (
              <ArrowDownRight className="w-4 h-4 text-[#ff4757]" />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-bold text-white text-sm">{trade.symbol}</span>
              <Badge variant="outline" className={cn(
                "text-[9px] px-1.5 py-0 border",
                isLong ? "border-[#00f5a0]/30 text-[#00f5a0]" : "border-[#ff4757]/30 text-[#ff4757]"
              )}>
                {trade.direction?.toUpperCase()}
              </Badge>
              {trade.timeframe && (
                <span className="text-[10px] text-gray-500">{trade.timeframe}</span>
              )}
            </div>
            <p className="text-[11px] text-gray-500 mt-0.5">
              {trade.entry_date ? format(new Date(trade.entry_date), "dd MMM yyyy • HH:mm", { locale: it }) : "—"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className={cn(
              "font-mono font-bold text-sm",
              isWin ? "text-[#00f5a0]" : isBE ? "text-gray-400" : "text-[#ff4757]"
            )}>
              {trade.result_pips != null ? (
                <>{trade.result_pips > 0 ? "+" : ""}{trade.result_pips} pips</>
              ) : (
                isWin ? "WIN" : isBE ? "BE" : "LOSS"
              )}
            </p>
            {trade.risk_reward != null && (
              <p className="text-[10px] text-[#00d4ff] font-mono">{trade.risk_reward}R</p>
            )}
          </div>
          <ChevronDown className={cn(
            "w-4 h-4 text-gray-500 transition-transform",
            expanded && "rotate-180"
          )} />
        </div>
      </button>

      {/* Expanded details */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 border-t border-white/5 pt-4 space-y-4">
              {/* Price levels */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: "Entry", value: trade.entry_price },
                  { label: "Exit", value: trade.exit_price },
                  { label: "TP", value: trade.take_profit },
                  { label: "SL", value: trade.stop_loss },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-white/5 rounded-lg p-2.5">
                    <p className="text-[10px] text-gray-500 uppercase">{label}</p>
                    <p className="font-mono text-sm text-white">{value ?? "—"}</p>
                  </div>
                ))}
              </div>

              {/* Setup & confirmations */}
              {trade.setup && (
                <div>
                  <p className="text-[10px] text-gray-500 uppercase mb-1">Setup</p>
                  <p className="text-sm text-white">{trade.setup}</p>
                </div>
              )}
              {trade.confirmations?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {trade.confirmations.map(c => (
                    <Badge key={c} variant="outline" className="text-[10px] border-[#00d4ff]/20 text-[#00d4ff]">
                      {c}
                    </Badge>
                  ))}
                </div>
              )}

              {/* Emotion */}
              {trade.emotion_rating && (
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map(n => (
                    <Star key={n} className={cn(
                      "w-4 h-4",
                      n <= trade.emotion_rating ? "fill-amber-400 text-amber-400" : "text-gray-700"
                    )} />
                  ))}
                </div>
              )}

              {/* Notes */}
              {trade.notes && (
                <div className="bg-white/5 rounded-lg p-3">
                  <p className="text-xs text-gray-300 leading-relaxed">{trade.notes}</p>
                </div>
              )}

              {/* Screenshot */}
              {trade.screenshot_url && (
                <img
                  src={trade.screenshot_url}
                  alt="Chart screenshot"
                  className="rounded-lg w-full max-h-64 object-cover border border-white/10"
                />
              )}

              {/* Actions */}
              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={(e) => { e.stopPropagation(); onEdit(trade); }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 text-gray-400 hover:text-white text-xs transition-colors"
                >
                  <Pencil className="w-3 h-3" /> Modifica
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); onDelete(trade.id); }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#ff4757]/10 text-[#ff4757] hover:bg-[#ff4757]/20 text-xs transition-colors"
                >
                  <Trash2 className="w-3 h-3" /> Elimina
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}