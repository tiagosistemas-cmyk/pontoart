"use client";
import { useState } from "react";
import { useClientes } from "@/lib/store";
import { Cliente, UF } from "@/lib/types";
import { Avatar, Card, EmptyState } from "@/components/ui";

const UF_OPTIONS: UF[] = ["SP","RJ","MG","ES","PR","SC","RS","DF","BA","GO"];

function ClienteForm({ initial, onSave, onClose }: {
  initial?: Partial<Cliente>;
  onSave: (c: Omit<Cliente, "id" | "created_at">) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState<Partial<Cliente>>(initial || {});
  const set = (f: keyof Cliente, v: string) => setForm((p) => ({ ...p, [f]: v }));
  const labelCls = "block text-xs font-medium text-gray-500 mb-1";
  const inputCls = "w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-y-auto max-h-[90vh]">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="text-base font-semibold">{initial?.id ? "Editar cliente" : "Novo cliente"}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-xl">&times;</button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); onSave(form as Omit<Cliente, "id" | "created_at">); onClose(); }} className="p-5 space-y-4">
          <div>
            <label className={labelCls}>Nome / Empresa *</label>
            <input className={inputCls} value={form.nome || ""} onChange={(e) => set("nome", e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Telefone</label>
              <input className={inputCls} value={form.telefone || ""} onChange={(e) => set("telefone", e.target.value)} placeholder="21 99999-9999" />
            </div>
            <div>
              <label className={labelCls}>CPF / CNPJ</label>
              <input className={inputCls} value={form.cpf_cnpj || ""} onChange={(e) => set("cpf_cnpj", e.target.value)} />
            </div>
          </div>
          <div>
            <label className={labelCls}>E-mail</label>
            <input type="email" className={inputCls} value={form.email || ""} onChange={(e) => set("email", e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>CEP</label>
              <input className={inputCls} value={form.cep || ""} onChange={(e) => set("cep", e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Número</label>
              <input className={inputCls} value={form.numero || ""} onChange={(e) => set("numero", e.target.value)} />
            </div>
          </div>
          <div>
            <label className={labelCls}>Endereço</label>
            <input className={inputCls} value={form.endereco || ""} onChange={(e) => set("endereco", e.target.value)} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>Bairro</label>
              <input className={inputCls} value={form.bairro || ""} onChange={(e) => set("bairro", e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Cidade</label>
              <input className={inputCls} value={form.cidade || ""} onChange={(e) => set("cidade", e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>UF</label>
              <select className={inputCls} value={form.uf || ""} onChange={(e) => set("uf", e.target.value)}>
                <option value="">—</option>
                {UF_OPTIONS.map((u) => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">Cancelar</button>
            <button type="submit" className="flex-1 py-2.5 rounded-xl bg-gray-900 text-white text-sm font-medium hover:bg-gray-700">{initial?.id ? "Salvar" : "Criar cliente"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ClientesPage() {
  const { clientes, addCliente, updateCliente } = useClientes();
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Cliente | undefined>();

  const filtered = clientes.filter((c) =>
    !search || c.nome.toLowerCase().includes(search.toLowerCase()) || (c.cidade || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex gap-3 items-center justify-between">
        <input
          type="search"
          placeholder="Buscar cliente..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 max-w-xs rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          onClick={() => { setEditing(undefined); setShowForm(true); }}
          className="px-4 py-1.5 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-700"
        >
          + Novo cliente
        </button>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="Nenhum cliente encontrado" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((c) => (
            <Card key={c.id} className="p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start gap-3">
                <Avatar name={c.nome} size={40} />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 text-sm truncate">{c.nome}</p>
                  <p className="text-xs text-gray-400">{c.bairro ? `${c.bairro} · ` : ""}{c.cidade}{c.uf ? ` · ${c.uf}` : ""}</p>
                </div>
              </div>
              {c.telefone && (
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs text-gray-500">{c.telefone}</span>
                  <a
                    href={`https://wa.me/55${c.telefone.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-green-100 text-green-700 hover:bg-green-200 font-medium"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 2C6.477 2 2 6.477 2 12c0 1.89.525 3.66 1.438 5.168L2 22l4.832-1.438A9.96 9.96 0 0012 22c5.523 0 10-4.477 10-10S17.523 2 12 2z" fillRule="evenodd" clipRule="evenodd"/></svg>
                    WhatsApp
                  </a>
                </div>
              )}
              {c.endereco && (
                <p className="text-xs text-gray-400 mt-2 truncate">{c.endereco}, {c.numero}</p>
              )}
              <button
                onClick={() => { setEditing(c); setShowForm(true); }}
                className="mt-3 w-full text-xs py-1.5 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50"
              >
                Editar
              </button>
            </Card>
          ))}
        </div>
      )}

      {showForm && (
        <ClienteForm
          initial={editing}
          onSave={editing ? (data) => updateCliente(editing.id, data) : addCliente}
          onClose={() => { setShowForm(false); setEditing(undefined); }}
        />
      )}
    </div>
  );
}
