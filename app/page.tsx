"use client";
import { useState } from "react";
import { usePedidos, useDashboard } from "@/lib/store";
import DashboardPage from "@/components/DashboardPage";
import PedidosPage from "@/components/PedidosPage";
import ClientesPage from "@/components/ClientesPage";

type Tab = "dashboard" | "pedidos" | "clientes";

const NAV: { id: Tab; label: string; icon: string }[] = [
  { id: "dashboard", label: "Dashboard",  icon: "📊" },
  { id: "pedidos",   label: "Pedidos",    icon: "📋" },
  { id: "clientes",  label: "Clientes",   icon: "👥" },
];

export default function Home() {
  const [tab, setTab] = useState<Tab>("dashboard");
  const { pedidos } = usePedidos();
  const stats = useDashboard(pedidos);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center h-14 gap-6">
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <div className="w-8 h-8 rounded-lg bg-gray-900 flex items-center justify-center text-white text-sm font-bold">P</div>
            <div>
              <span className="font-semibold text-gray-900 text-sm">Ponto Art</span>
              <span className="hidden sm:inline text-gray-400 text-xs ml-1.5">Cavalcante</span>
            </div>
          </div>
          <nav className="flex gap-1">
            {NAV.map((n) => (
              <button
                key={n.id}
                onClick={() => setTab(n.id)}
                className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                  tab === n.id
                    ? "bg-gray-100 text-gray-900 font-medium"
                    : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
                }`}
              >
                <span className="mr-1.5">{n.icon}</span>
                {n.label}
              </button>
            ))}
          </nav>
          <div className="ml-auto hidden md:flex items-center gap-4 text-xs text-gray-400">
            <span>Mês: <strong className="text-gray-700">R$ {Math.round(stats.receita_total).toLocaleString("pt-BR")}</strong></span>
            <span>Margem: <strong className={stats.margem_media >= 40 ? "text-green-700" : "text-amber-600"}>{stats.margem_media.toFixed(1)}%</strong></span>
            {stats.pedidos_atrasados > 0 && (
              <span className="bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium">
                {stats.pedidos_atrasados} atrasado{stats.pedidos_atrasados !== 1 ? "s" : ""}
              </span>
            )}
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6">
        {tab === "dashboard" && <DashboardPage />}
        {tab === "pedidos"   && <PedidosPage />}
        {tab === "clientes"  && <ClientesPage />}
      </main>
      <footer className="border-t border-gray-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between text-xs text-gray-400">
          <span>Ponto Art © {new Date().getFullYear()}</span>
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
            Dados locais (modo demo)
          </span>
        </div>
      </footer>
    </div>
  );
}
