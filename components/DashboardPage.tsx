"use client";
import { usePedidos, useDashboard } from "@/lib/store";
import { MetricCard, Card, fmt, fmtInt } from "@/components/ui";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend,
} from "recharts";

const COLORS_STATUS: Record<string, string> = {
  PRODUZINDO: "#3b82f6",
  PINTURA:    "#f59e0b",
  DESENHO:    "#8b5cf6",
  ENTREGUE:   "#10b981",
  CANCELADO:  "#ef4444",
};

const COLORS_CANAL = ["#10b981", "#f59e0b"];

export default function DashboardPage() {
  const { pedidos } = usePedidos();
  const stats = useDashboard(pedidos);

  const pedidoChartData = pedidos.map((p) => ({
    name: p.cliente?.nome?.split(" ").slice(0, 2).join(" ") || "—",
    receita: p.valor_venda,
    custo: p.total_custos,
    lucro: p.lucro,
    margem: parseFloat(p.margem_pct.toFixed(1)),
  }));

  const statusData = Object.entries(stats.por_status).map(([name, value]) => ({ name, value }));
  const canalData = Object.entries(stats.por_canal).map(([name, value]) => ({ name, value }));

  const custosData = pedidos.length > 0 ? [
    { name: "Serralheiro", valor: pedidos.reduce((s, p) => s + (p.custo_serralheiro || 0), 0) },
    { name: "Tarifa ML",   valor: pedidos.reduce((s, p) => s + (p.tarifa || 0), 0) },
    { name: "Envio",       valor: pedidos.reduce((s, p) => s + (p.taxa_envio || 0), 0) },
    { name: "Pintura",     valor: pedidos.reduce((s, p) => s + (p.pintura || 0), 0) },
    { name: "NF / Imp.",   valor: pedidos.reduce((s, p) => s + (p.nf2 || 0), 0) },
    { name: "Outros",      valor: pedidos.reduce((s, p) => s + (p.invest_excedente || 0), 0) },
  ].filter((d) => d.valor > 0) : [];

  const BAR_COLORS = ["#3b82f6","#f59e0b","#8b5cf6","#10b981","#ef4444","#06b6d4"];

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard label="Receita total" value={`R$ ${fmtInt(stats.receita_total)}`} sub={`${stats.total_pedidos} pedidos`} />
        <MetricCard label="Lucro líquido" value={`R$ ${fmtInt(stats.lucro_total)}`} sub="Após todos os custos" color="green" />
        <MetricCard label="Margem média" value={`${stats.margem_media.toFixed(1)}%`} sub="Sobre o faturado" color={stats.margem_media >= 40 ? "green" : "amber"} />
        <MetricCard label="Atrasados" value={`${stats.pedidos_atrasados}`} sub={`${stats.pedidos_no_prazo} no prazo`} color={stats.pedidos_atrasados > 0 ? "amber" : "green"} />
      </div>

      {/* Receita vs Lucro */}
      <Card className="p-5">
        <h2 className="text-sm font-medium text-gray-500 mb-4">Receita × Custo × Lucro por pedido</h2>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={pedidoChartData} margin={{ top: 0, right: 0, left: 0, bottom: 30 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-25} textAnchor="end" interval={0} />
            <YAxis tick={{ fontSize: 11 }} tickFormatter={(v: unknown) => `R$${(Number(v) / 1000).toFixed(0)}k`} />
            <Tooltip formatter={(v: unknown) => `R$ ${fmt(Number(v))}`} />
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
            <Bar dataKey="receita" name="Receita" fill="#3b82f6" radius={[3, 3, 0, 0]} />
            <Bar dataKey="custo"   name="Custo"   fill="#e5e7eb" radius={[3, 3, 0, 0]} />
            <Bar dataKey="lucro"   name="Lucro"   fill="#10b981" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Margem % */}
      <Card className="p-5">
        <h2 className="text-sm font-medium text-gray-500 mb-4">Margem de lucro % por pedido</h2>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={pedidoChartData} layout="vertical" margin={{ top: 0, right: 40, left: 80, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v: unknown) => `${Number(v)}%`} domain={[0, 70]} />
            <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={80} />
            <Tooltip formatter={(v: unknown) => `${Number(v).toFixed(1)}%`} />
            <Bar dataKey="margem" name="Margem %" fill="#8b5cf6" radius={[0, 3, 3, 0]} label={{ position: "right", fontSize: 11, formatter: (v: unknown) => `${Number(v)}%` }} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Pies row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-5">
          <h2 className="text-sm font-medium text-gray-500 mb-4">Status dos pedidos</h2>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" innerRadius={45} outerRadius={65} dataKey="value" nameKey="name" label={({ name, value }) => `${value}`} labelLine={false}>
                {statusData.map((entry) => (
                  <Cell key={entry.name} fill={COLORS_STATUS[entry.name] || "#9ca3af"} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2">
            {statusData.map((d) => (
              <span key={d.name} className="flex items-center gap-1 text-xs text-gray-500">
                <span className="w-2 h-2 rounded-sm" style={{ background: COLORS_STATUS[d.name] || "#9ca3af" }} />
                {d.name}
              </span>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-sm font-medium text-gray-500 mb-4">Canal de venda</h2>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={canalData} cx="50%" cy="50%" innerRadius={45} outerRadius={65} dataKey="value" nameKey="name" label={({ name, value }) => `${name} ${value}`} labelLine={false}>
                {canalData.map((entry, i) => (
                  <Cell key={entry.name} fill={COLORS_CANAL[i % COLORS_CANAL.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2">
            {canalData.map((d, i) => (
              <span key={d.name} className="flex items-center gap-1 text-xs text-gray-500">
                <span className="w-2 h-2 rounded-sm" style={{ background: COLORS_CANAL[i] }} />
                {d.name} — {d.value} pedido{d.value !== 1 ? "s" : ""}
              </span>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-sm font-medium text-gray-500 mb-4">Distribuição de custos</h2>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={custosData} margin={{ top: 0, right: 0, left: -20, bottom: 20 }}>
              <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-30} textAnchor="end" interval={0} />
              <YAxis tick={{ fontSize: 10 }} tickFormatter={(v: unknown) => `${(Number(v) / 1000).toFixed(1)}k`} />
              <Tooltip formatter={(v: unknown) => `R$ ${fmt(Number(v))}`} />
              {custosData.map((entry, i) => (
                <Bar key={entry.name} dataKey="valor" fill={BAR_COLORS[i % BAR_COLORS.length]} radius={[3, 3, 0, 0]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
}
