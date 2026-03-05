import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, SortDesc, SortAsc } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import DiarioStats from "@/components/diario/DiarioStats";
import TradeFormModal from "@/components/diario/TradeFormModal";
import TradeRow from "@/components/diario/TradeRow";

export default function Diario() {
  const [showForm, setShowForm] = useState(false);
  const [editTrade, setEditTrade] = useState(null);
  const [sortOrder, setSortOrder] = useState("desc");
  const [filterSymbol, setFilterSymbol] = useState("all");
  const [filterOutcome, setFilterOutcome] = useState("all");
  const queryClient = useQueryClient();

  const { data: trades = [], isLoading } = useQuery({
    queryKey: ["trades"],
    queryFn: () => base44.entities.Trade.list("-created_date", 500),
  });

  const handleSaved = () => {
    queryClient.invalidateQueries({ queryKey: ["trades"] });
  };

  const handleDelete = async (id) => {
    await base44.entities.Trade.delete(id);
    queryClient.invalidateQueries({ queryKey: ["trades"] });
  };

  const handleEdit = (trade) => {
    setEditTrade(trade);
    setShowForm(true);
  };

  // Filter & sort
  let filtered = [...trades];
  if (filterSymbol !== "all") filtered = filtered.filter(t => t.symbol === filterSymbol);
  if (filterOutcome !== "all") filtered = filtered.filter(t => t.outcome === filterOutcome);

  filtered.sort((a, b) => {
    const dateA = new Date(a.entry_date || a.created_date);
    const dateB = new Date(b.entry_date || b.created_date);
    return sortOrder === "desc" ? dateB - dateA : dateA - dateB;
  });

  const uniqueSymbols = [...new Set(trades.map(t => t.symbol).filter(Boolean))];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-2 border-[#00f5a0] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <DiarioStats trades={trades} />

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <Button
          onClick={() => { setEditTrade(null); setShowForm(true); }}
          className="bg-gradient-to-r from-[#00f5a0] to-[#00d4ff] text-[#0a0e17] font-bold hover:opacity-90 rounded-xl px-6"
        >
          <Plus className="w-4 h-4 mr-2" />
          Aggiungi Trade
        </Button>

        <div className="flex items-center gap-2 ml-auto">
          <Select value={filterSymbol} onValueChange={setFilterSymbol}>
            <SelectTrigger className="w-[130px] bg-white/5 border-white/10 text-white text-xs">
              <SelectValue placeholder="Simbolo" />
            </SelectTrigger>
            <SelectContent className="bg-[#1e293b] border-white/10">
              <SelectItem value="all" className="text-white">Tutti</SelectItem>
              {uniqueSymbols.map(s => (
                <SelectItem key={s} value={s} className="text-white">{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filterOutcome} onValueChange={setFilterOutcome}>
            <SelectTrigger className="w-[110px] bg-white/5 border-white/10 text-white text-xs">
              <SelectValue placeholder="Esito" />
            </SelectTrigger>
            <SelectContent className="bg-[#1e293b] border-white/10">
              <SelectItem value="all" className="text-white">Tutti</SelectItem>
              <SelectItem value="win" className="text-[#00f5a0]">Win</SelectItem>
              <SelectItem value="loss" className="text-[#ff4757]">Loss</SelectItem>
              <SelectItem value="breakeven" className="text-gray-400">BE</SelectItem>
            </SelectContent>
          </Select>

          <button
            onClick={() => setSortOrder(s => s === "desc" ? "asc" : "desc")}
            className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white transition-colors"
          >
            {sortOrder === "desc" ? <SortDesc className="w-4 h-4" /> : <SortAsc className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Trade List */}
      {filtered.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <p className="text-gray-500 text-sm">Nessun trade trovato.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(trade => (
            <TradeRow
              key={trade.id}
              trade={trade}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <TradeFormModal
        open={showForm}
        onOpenChange={setShowForm}
        onSaved={handleSaved}
        editTrade={editTrade}
      />
    </div>
  );
}