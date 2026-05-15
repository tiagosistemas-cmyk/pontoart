"use client";
import React from "react";
import { StatusVenda, Canal } from "@/lib/types";

export function fmt(n: number) {
  return n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
export function fmtInt(n: number) {
  return Math.round(n).toLocaleString("pt-BR");
}

const STATUS_CFG: Record<StatusVenda, { label: string; cls: string }> = {
  PRODUZINDO: { label: "Produzindo", cls: "bg-blue-100 text-blue-800" },
  PINTURA:    { label: "Pintura",    cls: "bg-amber-100 text-amber-800" },
  DESENHO:    { label: "Desenho",    cls: "bg-purple-100 text-purple-800" },
  ENTREGUE:   { label: "Entregue",   cls: "bg-green-100 text-green-800" },
  CANCELADO:  { label: "Cancelado",  cls: "bg-red-100 text-red-800" },
};

export function StatusBadge({ status }: { status: StatusVenda }) {
  const cfg = STATUS_CFG[status] || { label: status, cls: "bg-gray-100 text-gray-700" };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}

export function CanalBadge({ canal }: { canal: Canal }) {
  return canal === "ML" ? (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">ML</span>
  ) : (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">Loja</span>
  );
}

export function PrazoIndicator({ enviarAte, status }: { enviarAte?: string; status: StatusVenda }) {
  if (!enviarAte || status === "ENTREGUE" || status === "CANCELADO") return <span className="text-gray-400 text-xs">—</span>;
  const diff = Math.ceil((new Date(enviarAte).getTime() - Date.now()) / 86400000);
  if (diff < 0) return <span className="text-red-600 text-xs font-medium">Atrasado {Math.abs(diff)}d</span>;
  if (diff <= 3) return <span className="text-amber-600 text-xs font-medium">{diff}d restantes</span>;
  return <span className="text-green-700 text-xs font-medium">No prazo</span>;
}

export function MetricCard({
  label, value, sub, color,
}: {
  label: string; value: string; sub?: string; color?: "green" | "amber" | "default";
}) {
  const valueColor = color === "green" ? "text-green-700" : color === "amber" ? "text-amber-700" : "text-gray-900";
  return (
    <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
      <p className="text-xs uppercase tracking-wider text-gray-400 font-medium mb-1">{label}</p>
      <p className={`text-2xl font-semibold ${valueColor}`}>{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-white rounded-2xl border border-gray-100 shadow-sm ${className}`}>
      {children}
    </div>
  );
}

export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  const initials = name
    .split(" ")
    .filter((w) => w.length > 1)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
  return (
    <div
      className="rounded-full bg-gray-100 flex items-center justify-center text-gray-600 font-medium flex-shrink-0"
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {initials}
    </div>
  );
}

export function EmptyState({ title, desc }: { title: string; desc?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-3">
        <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0H4" />
        </svg>
      </div>
      <p className="text-gray-700 font-medium">{title}</p>
      {desc && <p className="text-gray-400 text-sm mt-1">{desc}</p>}
    </div>
  );
}
