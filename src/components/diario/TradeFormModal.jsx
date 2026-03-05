import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Star, Upload, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const SYMBOLS = ["NAS100", "SPX500", "XAUUSD", "EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "BTCUSD", "ETHUSD"];
const TIMEFRAMES = ["1m", "5m", "15m", "1H", "4H", "Daily"];
const CONFIRMATIONS_OPTIONS = ["Supporto", "Resistenza", "EMA", "Fibonacci", "RSI", "MACD", "Volume", "Break of Structure", "Order Block", "Supply/Demand", "Trendline", "Divergenza"];

const defaultForm = {
  symbol: "", direction: "long", timeframe: "", entry_date: "", exit_date: "",
  entry_price: "", exit_price: "", take_profit: "", stop_loss: "",
  setup: "", confirmations: [], notes: "", emotion_rating: 3, screenshot_url: ""
};

export default function TradeFormModal({ open, onOpenChange, onSaved, editTrade }) {
  const [form, setForm] = useState(editTrade || defaultForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  React.useEffect(() => {
    if (open) {
      setForm(editTrade || defaultForm);
    }
  }, [open, editTrade]);

  const calcDerived = (updated) => {
    const entry = parseFloat(updated.entry_price);
    const exit = parseFloat(updated.exit_price);
    const sl = parseFloat(updated.stop_loss);
    const tp = parseFloat(updated.take_profit);

    // Auto pips
    if (entry && exit) {
      const direction = updated.direction || "long";
      updated.result_pips = direction === "long"
        ? parseFloat((exit - entry).toFixed(5))
        : parseFloat((entry - exit).toFixed(5));
    }
    // Auto outcome
    if (entry && exit) {
      if (exit > entry) updated.outcome = updated.direction === "long" ? "win" : "loss";
      else if (exit < entry) updated.outcome = updated.direction === "long" ? "loss" : "win";
      else updated.outcome = "breakeven";
    }
    // Auto RR
    if (entry && sl && tp && entry !== sl) {
      const risk = Math.abs(entry - sl);
      const reward = Math.abs(tp - entry);
      updated.risk_reward = risk > 0 ? parseFloat((reward / risk).toFixed(2)) : 0;
    }
    return updated;
  };

  const handleChange = (field, value) => {
    setForm(prev => {
      const updated = { ...prev, [field]: value };
      return calcDerived(updated);
    });
  };

  const toggleConfirmation = (c) => {
    setForm(prev => ({
      ...prev,
      confirmations: prev.confirmations?.includes(c)
        ? prev.confirmations.filter(x => x !== c)
        : [...(prev.confirmations || []), c]
    }));
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setForm(prev => ({ ...prev, screenshot_url: file_url }));
    setUploading(false);
  };

  const handleSubmit = async () => {
    setSaving(true);
    const data = {
      ...form,
      entry_price: parseFloat(form.entry_price) || 0,
      exit_price: parseFloat(form.exit_price) || 0,
      take_profit: form.take_profit ? parseFloat(form.take_profit) : undefined,
      stop_loss: form.stop_loss ? parseFloat(form.stop_loss) : undefined,
      result_pips: form.result_pips !== "" ? parseFloat(form.result_pips) : undefined,
      risk_reward: form.risk_reward !== "" ? parseFloat(form.risk_reward) : undefined,
      emotion_rating: form.emotion_rating || 3,
    };
    if (editTrade?.id) {
      await base44.entities.Trade.update(editTrade.id, data);
    } else {
      await base44.entities.Trade.create(data);
    }
    setSaving(false);
    onSaved();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[#111827] border-white/10 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
            {editTrade?.id ? "Modifica Trade" : "Nuovo Trade"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Symbol & Direction */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-gray-400 text-xs uppercase tracking-wider">Simbolo</Label>
              <Select value={form.symbol} onValueChange={v => handleChange("symbol", v)}>
                <SelectTrigger className="bg-white/5 border-white/10 text-white mt-1">
                  <SelectValue placeholder="Seleziona..." />
                </SelectTrigger>
                <SelectContent className="bg-[#1e293b] border-white/10">
                  {SYMBOLS.map(s => (
                    <SelectItem key={s} value={s} className="text-white">{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-gray-400 text-xs uppercase tracking-wider">Direzione</Label>
              <div className="flex gap-2 mt-1">
                {["long", "short"].map(d => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => handleChange("direction", d)}
                    className={cn(
                      "flex-1 py-2.5 rounded-xl font-semibold text-sm uppercase transition-all",
                      form.direction === d
                        ? d === "long"
                          ? "bg-[#00f5a0]/20 text-[#00f5a0] border border-[#00f5a0]/30"
                          : "bg-[#ff4757]/20 text-[#ff4757] border border-[#ff4757]/30"
                        : "bg-white/5 text-gray-500 border border-white/10"
                    )}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Timeframe & Dates */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label className="text-gray-400 text-xs uppercase tracking-wider">Timeframe</Label>
              <Select value={form.timeframe} onValueChange={v => handleChange("timeframe", v)}>
                <SelectTrigger className="bg-white/5 border-white/10 text-white mt-1">
                  <SelectValue placeholder="TF" />
                </SelectTrigger>
                <SelectContent className="bg-[#1e293b] border-white/10">
                  {TIMEFRAMES.map(t => (
                    <SelectItem key={t} value={t} className="text-white">{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-gray-400 text-xs uppercase tracking-wider">Entry Time</Label>
              <Input
                type="datetime-local"
                value={form.entry_date?.slice(0, 16) || ""}
                onChange={e => handleChange("entry_date", e.target.value)}
                className="bg-white/5 border-white/10 text-white mt-1"
              />
            </div>
            <div>
              <Label className="text-gray-400 text-xs uppercase tracking-wider">Exit Time</Label>
              <Input
                type="datetime-local"
                value={form.exit_date?.slice(0, 16) || ""}
                onChange={e => handleChange("exit_date", e.target.value)}
                className="bg-white/5 border-white/10 text-white mt-1"
              />
            </div>
          </div>

          {/* Prices */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { field: "entry_price", label: "Entry" },
              { field: "exit_price", label: "Exit" },
              { field: "take_profit", label: "TP" },
              { field: "stop_loss", label: "SL" },
            ].map(({ field, label }) => (
              <div key={field}>
                <Label className="text-gray-400 text-xs uppercase tracking-wider">{label}</Label>
                <Input
                  type="number"
                  step="any"
                  value={form[field]}
                  onChange={e => handleChange(field, e.target.value)}
                  className="bg-white/5 border-white/10 text-white mt-1 font-mono"
                  placeholder="0.00"
                />
              </div>
            ))}
          </div>

          {/* Auto-calculated preview */}
          {(form.entry_price && form.exit_price) && (
            <div className="flex flex-wrap gap-3 p-3 rounded-xl bg-white/5 border border-white/10 text-sm">
              <span className="text-gray-400">Calcolato automaticamente →</span>
              <span className={form.result_pips >= 0 ? "text-[#00f5a0] font-mono" : "text-[#ff4757] font-mono"}>
                {form.result_pips > 0 ? "+" : ""}{form.result_pips} pips
              </span>
              <span className={form.outcome === "win" ? "text-[#00f5a0] font-semibold" : form.outcome === "loss" ? "text-[#ff4757] font-semibold" : "text-gray-400 font-semibold"}>
                {form.outcome === "win" ? "✅ Win" : form.outcome === "loss" ? "❌ Loss" : "➖ Breakeven"}
              </span>
              {form.risk_reward ? <span className="text-[#00d4ff] font-mono">R:R {form.risk_reward}</span> : null}
            </div>
          )}

          {/* Setup */}
          <div>
            <Label className="text-gray-400 text-xs uppercase tracking-wider">Setup / Strategia</Label>
            <Input
              value={form.setup}
              onChange={e => handleChange("setup", e.target.value)}
              className="bg-white/5 border-white/10 text-white mt-1"
              placeholder="es. BOS + OB su 15m"
            />
          </div>

          {/* Confirmations */}
          <div>
            <Label className="text-gray-400 text-xs uppercase tracking-wider mb-2 block">Conferme</Label>
            <div className="flex flex-wrap gap-2">
              {CONFIRMATIONS_OPTIONS.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleConfirmation(c)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                    form.confirmations?.includes(c)
                      ? "bg-[#00d4ff]/20 text-[#00d4ff] border border-[#00d4ff]/30"
                      : "bg-white/5 text-gray-500 border border-white/10 hover:border-white/20"
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Emotion Rating */}
          <div>
            <Label className="text-gray-400 text-xs uppercase tracking-wider mb-2 block">Stato Emotivo</Label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map(n => (
                <button
                  key={n}
                  type="button"
                  onClick={() => handleChange("emotion_rating", n)}
                  className="transition-transform hover:scale-110"
                >
                  <Star className={cn(
                    "w-7 h-7 transition-colors",
                    n <= (form.emotion_rating || 0)
                      ? "fill-amber-400 text-amber-400"
                      : "text-gray-600"
                  )} />
                </button>
              ))}
              <span className="ml-2 text-sm text-gray-500">
                {["", "Panico", "Ansioso", "Neutro", "Sicuro", "In Zona"][form.emotion_rating || 3]}
              </span>
            </div>
          </div>

          {/* Notes */}
          <div>
            <Label className="text-gray-400 text-xs uppercase tracking-wider">Note</Label>
            <Textarea
              value={form.notes}
              onChange={e => handleChange("notes", e.target.value)}
              className="bg-white/5 border-white/10 text-white mt-1 min-h-[80px]"
              placeholder="Commento sull'operazione..."
            />
          </div>

          {/* Screenshot */}
          <div>
            <Label className="text-gray-400 text-xs uppercase tracking-wider mb-2 block">Screenshot</Label>
            {form.screenshot_url ? (
              <div className="relative rounded-xl overflow-hidden border border-white/10">
                <img src={form.screenshot_url} alt="Chart" className="w-full max-h-48 object-cover" />
                <button
                  type="button"
                  onClick={() => handleChange("screenshot_url", "")}
                  className="absolute top-2 right-2 p-1 rounded-full bg-black/60 hover:bg-black/80"
                >
                  <X className="w-4 h-4 text-white" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed border-white/10 hover:border-[#00d4ff]/30 cursor-pointer transition-colors">
                {uploading ? (
                  <Loader2 className="w-6 h-6 text-[#00d4ff] animate-spin" />
                ) : (
                  <>
                    <Upload className="w-6 h-6 text-gray-500 mb-2" />
                    <span className="text-xs text-gray-500">Carica screenshot del grafico</span>
                  </>
                )}
                <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
              </label>
            )}
          </div>

          {/* Submit */}
          <Button
            onClick={handleSubmit}
            disabled={saving || !form.symbol || !form.entry_price || !form.exit_price}
            className="w-full py-6 bg-gradient-to-r from-[#00f5a0] to-[#00d4ff] text-[#0a0e17] font-bold text-base hover:opacity-90 rounded-xl"
          >
            {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : editTrade?.id ? "Aggiorna Trade" : "Salva Trade"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}