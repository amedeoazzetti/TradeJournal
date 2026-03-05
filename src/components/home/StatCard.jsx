import React from "react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export default function StatCard({ title, value, icon: Icon, color = "blue", subtitle }) {
  const colors = {
    green: { bg: "bg-[#00f5a0]/10", text: "text-[#00f5a0]", border: "border-[#00f5a0]/20", shadow: "neon-border-green" },
    red: { bg: "bg-[#ff4757]/10", text: "text-[#ff4757]", border: "border-[#ff4757]/20", shadow: "neon-border-red" },
    blue: { bg: "bg-[#00d4ff]/10", text: "text-[#00d4ff]", border: "border-[#00d4ff]/20", shadow: "neon-border-blue" },
    purple: { bg: "bg-[#a855f7]/10", text: "text-[#a855f7]", border: "border-[#a855f7]/20" },
    yellow: { bg: "bg-amber-500/10", text: "text-amber-400", border: "border-amber-500/20" },
  };
  const c = colors[color] || colors.blue;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn("glass-card rounded-2xl p-5 border", c.border, c.shadow)}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider text-gray-500 mb-2">{title}</p>
          <p className={cn("text-3xl font-bold font-mono", c.text)}>{value}</p>
          {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
        </div>
        <div className={cn("p-2.5 rounded-xl", c.bg)}>
          <Icon className={cn("w-5 h-5", c.text)} />
        </div>
      </div>
    </motion.div>
  );
}