import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { BarChart3, BookOpen, PieChart, CalendarDays, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from '@/lib/auth';

export default function Layout({ children, currentPageName }) {
  const { logout } = useAuth();
  const navItems = [
    { name: "Home", icon: BarChart3, label: "Dashboard" },
    { name: "Diario", icon: BookOpen, label: "Diario" },
    { name: "Statistiche", icon: PieChart, label: "Statistiche" },
    { name: "Calendario", icon: CalendarDays, label: "Calendario" },
  ];

  return (
    <div className="min-h-screen bg-[#0a0e17] text-white">
      <style>{`
        :root {
          --accent-green: #00f5a0;
          --accent-red: #ff4757;
          --accent-blue: #00d4ff;
          --accent-purple: #a855f7;
          --card-bg: rgba(15, 23, 42, 0.8);
          --card-border: rgba(255, 255, 255, 0.06);
          --surface: #111827;
        }
        body {
          background: #0a0e17;
        }
        .glass-card {
          background: var(--card-bg);
          border: 1px solid var(--card-border);
          backdrop-filter: blur(20px);
        }
        .glow-green { text-shadow: 0 0 20px rgba(0, 245, 160, 0.3); }
        .glow-red { text-shadow: 0 0 20px rgba(255, 71, 87, 0.3); }
        .glow-blue { text-shadow: 0 0 20px rgba(0, 212, 255, 0.3); }
        .neon-border-green { box-shadow: 0 0 15px rgba(0, 245, 160, 0.1), inset 0 0 15px rgba(0, 245, 160, 0.05); }
        .neon-border-red { box-shadow: 0 0 15px rgba(255, 71, 87, 0.1), inset 0 0 15px rgba(255, 71, 87, 0.05); }
        .neon-border-blue { box-shadow: 0 0 15px rgba(0, 212, 255, 0.1), inset 0 0 15px rgba(0, 212, 255, 0.05); }
        
        /* Custom scrollbar */
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }
      `}</style>

      {/* Top Navigation */}
      <nav className="sticky top-0 z-50 glass-card border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#00f5a0] to-[#00d4ff] flex items-center justify-center">
                <BarChart3 className="w-4 h-4 text-[#0a0e17]" />
              </div>
              <span className="text-lg font-bold tracking-tight">
                Trade<span className="text-[#00f5a0]">Journal</span>
              </span>
            </div>

            <div className="flex items-center gap-1 bg-white/5 rounded-xl p-1">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  to={createPageUrl(item.name)}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300",
                    currentPageName === item.name
                      ? "bg-gradient-to-r from-[#00f5a0]/20 to-[#00d4ff]/20 text-[#00f5a0]"
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                  )}
                >
                  <item.icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{item.label}</span>
                </Link>
              ))}
            </div>

            <button
              onClick={logout}
              title="Esci"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm text-gray-500 hover:text-[#ff4757] hover:bg-[#ff4757]/10 transition-all duration-200"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline text-xs">Esci</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Page Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24">
        {children}
      </main>
    </div>
  );
}