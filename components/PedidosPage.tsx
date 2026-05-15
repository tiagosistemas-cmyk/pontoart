"use client";
import { useState, useMemo } from "react";
import { usePedidos } from "@/lib/store";
import { StatusVenda } from "@/lib/types";
import { StatusBadge, CanalBadge, PrazoIndicator, Card, EmptyState, fmt } from "@/components/ui";
import PedidoForm from "@/components/PedidoForm";
import { Pedido } from "@/lib/types";

const STATUS_FILTERS: { label: string; value: StatusVenda | "TODOS" }[] = [
  { label: "Todos", value: "TODOS" },
  { label: "Produzindo", value: "PRODUZINDO" },
  { label: "Pintura", value: "PINTURA" },
  { label: "Desenho", value: "DESENHO" },
  { label: "Entregue", value: "ENTREGUE" },
];

export default function PedidosPage() {
  const { pedidos, addPedido, updatePedido, deletePedido } = usePedidos();
  const [filter, setFilter] = useState<StatusVenda | "TODOS">("TODOS");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Pedido | undefined>();
  const [expanded, setExpanded] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return pedidos.filter((p) => {
      if (filter !== "TODOS" && p.status !== filter) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          p.produto.toLowerCase().includes(q) ||
          (p.cliente?.nome || "").toLowerCase().includes(q) ||
          (p.serralheiro || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [pedidos, filter, search]);

  function openEdit(p: Pedido) {
    setEditing(p);
    setShowForm(true);
  }

  function handleSave(data: Omit<Pedido, "id" | "created_at">) {
    if (editing) {
      updatePedido(editing.id, data);
    } else {
      addPedido(data);
    }
    setEditing(undefined);
    setShowForm(false);
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                filter === f.value
                  ? "bg-gray-900 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {f.label}
              {f.value !== "TODOS" && (
                <span className="ml-1 opacity-60">
                  {pedidos.filter((p) => p.status === f.value).length}
                </span>
              )}
            </button>
          ))}
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <input
            type="search"
            placeholder="Buscar pedido ou cliente..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 sm:w-60 rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={() => { setEditing(undefined); setShowForm(true); }}
            className="px-4 py-1.5 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-700 whitespace-nowrap"
          >
            + Novo
          </button>
        </div>
      </div>

      {/* Table */}
      <Card>
        {filtered.length === 0 ? (
          <EmptyState title="Nenhum pedido encontrado" desc="Tente ajustar os filtros ou criar um novo pedido." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left text-xs font-medium text-gray-400 uppercase tracking-wider px-4 py-3">Cliente</th>
                  <th className="text-left text-xs font-medium text-gray-400 uppercase tracking-wider px-4 py-3">Produto</th>
                  <th className="text-left text-xs font-medium text-gray-400 uppercase tracking-wider px-4 py-3">Canal</th>
                  <th className="text-left text-xs font-medium text-gray-400 uppercase tracking-wider px-4 py-3">Status</th>
                  <th className="text-left text-xs font-medium text-gray-400 uppercase tracking-wider px-4 py-3">Prazo</th>
                  <th className="text-right text-xs font-medium text-gray-400 uppercase tracking-wider px-4 py-3">Venda</th>
                  <th className="text-right text-xs font-medium text-gray-400 uppercase tracking-wider px-4 py-3">Lucro</th>
                  <th className="text-right text-xs font-medium text-gray-400 uppercase tracking-wider px-4 py-3">%</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <>
                    <tr
                      key={p.id}
                      className="border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition-colors"
                      onClick={() => setExpanded(expanded === p.id ? null : p.id)}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {!p.pago && (
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0" title="Pagamento pendente" />
                          )}
                          <span className="font-medium text-gray-900 truncate max-w-[140px]">{p.cliente?.nome || "—"}</span>
                        </div>
                        <div className="text-xs text-gray-400">{p.cliente?.cidade} · {p.cliente?.uf}</div>
                      </td>
                      <td className="px-4 py-3 max-w-[180px]">
                        <span className="truncate block text-gray-700">{p.produto}</span>
                      </td>
                      <td className="px-4 py-3"><CanalBadge canal={p.vendeu} /></td>
                      <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                      <td className="px-4 py-3"><PrazoIndicator enviarAte={p.enviar_ate} status={p.status} /></td>
                      <td className="px-4 py-3 text-right font-mono text-gray-900">R$ {fmt(p.valor_venda)}</td>
                      <td className="px-4 py-3 text-right font-mono text-green-700 font-medium">R$ {fmt(p.lucro)}</td>
                      <td className="px-4 py-3 text-right">
                        <span className={`text-xs font-semibold ${p.margem_pct >= 40 ? "text-green-700" : "text-amber-600"}`}>
                          {p.margem_pct.toFixed(1)}%
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={(e) => { e.stopPropagation(); openEdit(p); }}
                          className="text-gray-400 hover:text-gray-700 text-xs px-2 py-1 rounded hover:bg-gray-100"
                        >
                          Editar
                        </button>
                      </td>
                    </tr>
                    {expanded === p.id && (
                      <tr key={`${p.id}-detail`} className="bg-blue-50/40">
                        <td colSpan={9} className="px-4 py-3">
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                            <div><span className="text-gray-400">Serralheiro: </span><strong>{p.serralheiro || "—"}</strong></div>
                            <div><span className="text-gray-400">Pagamento: </span><strong>{p.forma_pag || "—"}</strong></div>
                            <div><span className="text-gray-400">Envio: </span><strong>{p.forma_envio || "—"}</strong></div>
                            <div><span className="text-gray-400">Pago: </span><strong className={p.pago ? "text-green-700" : "text-red-600"}>{p.pago ? "Sim" : `Faltam R$ ${fmt(p.falta || p.valor_venda)}`}</strong></div>
                            <div><span className="text-gray-400">Tarifa ML: </span>R$ {fmt(p.tarifa)}</div>
                            <div><span className="text-gray-400">Taxa envio: </span>R$ {fmt(p.taxa_envio)}</div>
                            <div><span className="text-gray-400">Custo serralh.: </span>R$ {fmt(p.custo_serralheiro)}</div>
                            <div><span className="text-gray-400">Pintura: </span>R$ {fmt(p.pintura || 0)}</div>
                            <div><span className="text-gray-400">NF / Imp.: </span>R$ {fmt(p.nf2 || 0)}</div>
                            <div><span className="text-gray-400">Invest. excedente: </span>R$ {fmt(p.invest_excedente || 0)}</div>
                            <div><span className="text-gray-400">Total custos: </span><strong>R$ {fmt(p.total_custos)}</strong></div>
                            {p.tipo_invest && <div><span className="text-gray-400">Obs: </span>{p.tipo_invest}</div>}
                          </div>
                          <div className="mt-2 flex gap-2">
                            <button
                              onClick={() => { updatePedido(p.id, { pago: !p.pago }); }}
                              className={`text-xs px-3 py-1 rounded-lg border ${p.pago ? "border-gray-200 text-gray-500" : "border-green-300 text-green-700 bg-green-50 hover:bg-green-100"}`}
                            >
                              {p.pago ? "Marcar não pago" : "✓ Marcar como pago"}
                            </button>
                            {p.status !== "ENTREGUE" && (
                              <button
                                onClick={() => { updatePedido(p.id, { status: "ENTREGUE", entregue_em: new Date().toISOString().split("T")[0] }); }}
                                className="text-xs px-3 py-1 rounded-lg border border-blue-300 text-blue-700 bg-blue-50 hover:bg-blue-100"
                              >
                                ✓ Marcar entregue
                              </button>
                            )}
                            <button
                              onClick={() => { if (confirm("Excluir este pedido?")) deletePedido(p.id); }}
                              className="text-xs px-3 py-1 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 ml-auto"
                            >
                              Excluir
                            </button>
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {showForm && (
        <PedidoForm
          initial={editing}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditing(undefined); }}
        />
      )}
    </div>
  );
}
