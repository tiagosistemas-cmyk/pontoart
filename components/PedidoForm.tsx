"use client";
import { useState, useEffect } from "react";
import { Pedido, StatusVenda, Canal, FormaPag, FormaEnvio } from "@/lib/types";
import { useClientes, calcCustos } from "@/lib/store";
import { fmt } from "@/components/ui";

interface Props {
  initial?: Partial<Pedido>;
  onSave: (data: Omit<Pedido, "id" | "created_at">) => void;
  onClose: () => void;
}

const emptyForm: Partial<Pedido> = {
  pago: false,
  status: "PRODUZINDO",
  vendeu: "LOJA",
  forma_pag: "PIX",
  forma_envio: "JEAN OU TRANSPORTADORA",
  valor_venda: 0,
  tarifa: 0,
  taxa_envio: 0,
  custo_serralheiro: 0,
  serralheiro: "RENATO",
  custo_material: 0,
  pintura: 0,
  pintado: false,
  ins_ofic_embal: 0,
  embalagem: 0,
  nf2: 0,
  invest_excedente: 0,
};

export default function PedidoForm({ initial, onSave, onClose }: Props) {
  const { clientes } = useClientes();
  const [form, setForm] = useState<Partial<Pedido>>({ ...emptyForm, ...initial });

  const calcs = calcCustos(form);

  function set(field: keyof Pedido, value: unknown) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.cliente_id || !form.produto || !form.data_venda) return;
    onSave({
      ...form,
      ...calcs,
      data_venda: form.data_venda!,
      produto: form.produto!,
      cliente_id: form.cliente_id!,
      status: form.status as StatusVenda,
      vendeu: form.vendeu as Canal,
      valor_venda: form.valor_venda!,
      tarifa: form.tarifa!,
      taxa_envio: form.taxa_envio!,
      custo_serralheiro: form.custo_serralheiro!,
      pago: form.pago!,
    } as Omit<Pedido, "id" | "created_at">);
    onClose();
  }

  const labelCls = "block text-xs font-medium text-gray-500 mb-1";
  const inputCls = "w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";
  const selectCls = inputCls;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-gray-100 sticky top-0 bg-white z-10">
          <h2 className="text-base font-semibold text-gray-900">{initial?.id ? "Editar pedido" : "Novo pedido"}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-xl leading-none">&times;</button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          {/* Cliente + Produto */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Cliente *</label>
              <select className={selectCls} value={form.cliente_id || ""} onChange={(e) => set("cliente_id", e.target.value)} required>
                <option value="">Selecione...</option>
                {clientes.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Data da venda *</label>
              <input type="date" className={inputCls} value={form.data_venda || ""} onChange={(e) => set("data_venda", e.target.value)} required />
            </div>
          </div>

          <div>
            <label className={labelCls}>Produto / Descrição *</label>
            <input type="text" className={inputCls} value={form.produto || ""} onChange={(e) => set("produto", e.target.value)} required placeholder="Ex: Toalheiro duplo teto preto fosco" />
          </div>

          {/* Status + Canal + Enviar até */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Status</label>
              <select className={selectCls} value={form.status || "PRODUZINDO"} onChange={(e) => set("status", e.target.value)}>
                {["PRODUZINDO","PINTURA","DESENHO","ENTREGUE","CANCELADO"].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Canal de venda</label>
              <select className={selectCls} value={form.vendeu || "LOJA"} onChange={(e) => set("vendeu", e.target.value)}>
                <option value="LOJA">Loja</option>
                <option value="ML">Mercado Livre</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Enviar até</label>
              <input type="date" className={inputCls} value={form.enviar_ate || ""} onChange={(e) => set("enviar_ate", e.target.value)} />
            </div>
          </div>

          {/* Pagamento */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Forma de pagamento</label>
              <select className={selectCls} value={form.forma_pag || "PIX"} onChange={(e) => set("forma_pag", e.target.value)}>
                {["ML","PIX","CARTAO","BOLETO"].map((f) => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Forma de envio</label>
              <select className={selectCls} value={form.forma_envio || ""} onChange={(e) => set("forma_envio", e.target.value)}>
                <option value="MERCADO ENVIOS">Mercado Envios</option>
                <option value="JEAN OU TRANSPORTADORA">Jean / Transportadora</option>
                <option value="RETIRADA">Retirada</option>
              </select>
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                <input type="checkbox" checked={form.pago || false} onChange={(e) => set("pago", e.target.checked)} className="rounded" />
                Pago
              </label>
            </div>
          </div>

          {/* Valores */}
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Valores e custos</h3>
            <div className="grid grid-cols-3 gap-3">
              {([
                ["Valor venda (R$)", "valor_venda"],
                ["Tarifa ML (R$)", "tarifa"],
                ["Taxa envio (R$)", "taxa_envio"],
                ["Custo serralheiro", "custo_serralheiro"],
                ["Custo material", "custo_material"],
                ["Pintura", "pintura"],
                ["Instal / Embal.", "ins_ofic_embal"],
                ["NF / Imposto", "nf2"],
                ["Invest. excedente", "invest_excedente"],
              ] as [string, keyof Pedido][]).map(([label, field]) => (
                <div key={field}>
                  <label className={labelCls}>{label}</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    className={inputCls}
                    value={(form[field] as number) || 0}
                    onChange={(e) => set(field, parseFloat(e.target.value) || 0)}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Summary */}
          <div className="bg-gray-50 rounded-xl p-4 flex gap-6 text-sm">
            <div><span className="text-gray-400">Total custos: </span><strong>R$ {fmt(calcs.total_custos)}</strong></div>
            <div><span className="text-gray-400">Lucro: </span><strong className={calcs.lucro >= 0 ? "text-green-700" : "text-red-600"}>R$ {fmt(calcs.lucro)}</strong></div>
            <div><span className="text-gray-400">Margem: </span><strong className={calcs.margem_pct >= 40 ? "text-green-700" : "text-amber-600"}>{calcs.margem_pct.toFixed(1)}%</strong></div>
          </div>

          {/* Serralheiro */}
          <div>
            <label className={labelCls}>Serralheiro</label>
            <input type="text" className={inputCls} value={form.serralheiro || ""} onChange={(e) => set("serralheiro", e.target.value)} placeholder="Nome do serralheiro" />
          </div>

          <div>
            <label className={labelCls}>Observações / Invest. tipo</label>
            <input type="text" className={inputCls} value={form.tipo_invest || ""} onChange={(e) => set("tipo_invest", e.target.value)} placeholder="Ex: RT Ana Meirelles, aguardando desenho..." />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">
              Cancelar
            </button>
            <button type="submit" className="flex-1 py-2.5 rounded-xl bg-gray-900 text-white text-sm font-medium hover:bg-gray-700">
              {initial?.id ? "Salvar alterações" : "Criar pedido"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
