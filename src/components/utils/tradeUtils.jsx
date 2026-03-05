/**
 * Calcola i pips corretti in base alla direzione del trade.
 * Per LONG: exit - entry
 * Per SHORT: entry - exit
 */
export function calcPips(trade) {
  if (trade.entry_price != null && trade.exit_price != null) {
    const entry = parseFloat(trade.entry_price);
    const exit = parseFloat(trade.exit_price);
    if (trade.direction === "short") {
      return parseFloat((entry - exit).toFixed(5));
    }
    return parseFloat((exit - entry).toFixed(5));
  }
  return trade.result_pips || 0;
}